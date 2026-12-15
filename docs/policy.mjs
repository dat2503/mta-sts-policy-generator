function host(raw, field) {
  const name = raw.replace(/\.$/, '')
  const labels = name.split('.')
  if (name.length > 253 || labels.length < 2 || !/[a-z]/i.test(labels.at(-1)) ||
      labels.some(l => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(l)))
    throw Error(field + ': use a full ASCII hostname, without a port, IP or URL.')
  try {
    if (new URL('https://' + name).hostname === name.toLowerCase()) return name.toLowerCase()
  } catch {}
  throw Error(field + ': invalid hostname.')
}

function list(text, patterns) {
  return [...new Set(text.split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(s =>
    patterns && s.startsWith('*.') ? '*.' + host(s.slice(2), 'Wildcard') : host(s, patterns ? 'MX pattern' : 'Current MX')
  ))]
}

export function generate({domain, mode, age, patterns, current, email, id}) {
  const d = host(domain.trim(), 'Mail domain')
  if (('_smtp._tls.' + d).length > 253) throw Error('Domain too long for DNS record names.')
  if (!['none','testing','enforce'].includes(mode)) throw Error('Invalid mode.')
  if (!/^\d{1,10}$/.test(age) || Number(age) > 31557600) throw Error('Use 0 to 31557600 whole seconds.')
  if (!/^[a-z0-9]{1,32}$/i.test(id)) throw Error('Use 1–32 letters or digits for the ID.')
  const mx = mode === 'none' ? [] : list(patterns,true)
  if (mode !== 'none' && !mx.length) throw Error('Add at least one MX pattern.')
  if (mx.some(m => m.length > 253)) throw Error('MX pattern too long.')
  const hosts = mode === 'none' ? [] : list(current,false)
  const missing = hosts.filter(h => !mx.some(m => m === h || (m.startsWith('*.') && h.slice(h.indexOf('.')) === m.slice(1))))
  const file = ['version: STSv1','mode: ' + mode,...mx.map(m => 'mx: ' + m),'max_age: ' + Number(age),''].join('\r\n')
  if (file.length > 64000) throw Error('Keep the policy under 64 KB for compatibility.')
  let tls = ''
  if (email.trim()) {
    const [user, dest, ...extra] = email.trim().split('@')
    if (!dest || extra.length || user.length > 64 || !/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*$/i.test(user))
      throw Error('Use one simple report address like tls@example.org.')
    tls = 'v=TLSRPTv1; rua=mailto:' + user.replaceAll('+','%2B') + '@' + host(dest,'Report domain')
    if (tls.length > 255) throw Error('Use a shorter address for one TXT string.')
  }
  return {file, missing, count: hosts.length, tls, sts:'v=STSv1; id=' + id,
    url:'https://mta-sts.' + d + '/.well-known/mta-sts.txt', stsHost:'_mta-sts.' + d, tlsHost:'_smtp._tls.' + d}
}
