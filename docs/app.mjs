import {generate} from './policy.mjs'
const $ = id => document.getElementById(id)
const form = $('settings')
const keys = ['file','url','stsHost','sts','tlsHost','tls']
let previous
function renew(){
  $('id').value = crypto.randomUUID().replaceAll('-','').slice(0,16)
}
function render(){
  const none = $('mode').value === 'none'
  $('inputs').hidden = none
  $('warning').textContent = none ? 'Withdrawal • Keep serving this policy through the previous cache lifetime.' :
    $('mode').value === 'enforce' ? 'Enforcement can block incoming mail. Check every MX and certificate first.' : 'Testing lets senders report failures without blocking delivery under this policy.'
  $('warning').classList.toggle('alert',$('mode').value === 'enforce')
  $('error').textContent = ''
  $('feedback').textContent = ''
  try {
    const values = Object.fromEntries(new FormData(form))
    let data = generate(values)
    if(previous && previous !== data.file){
      renew()
      data = generate({...values,id:$('id').value})
    }
    previous = data.file
    for (const key of keys) $(key).textContent = data[key]
    $('reports').hidden = !data.tls
    $('coverage').hidden = none
    $('coverage').classList.toggle('alert',!!data.missing.length)
    $('coverage').textContent = !data.count ? 'Coverage unknown • Add current MX hosts to compare.' :
      (data.count-data.missing.length) + ' of ' + data.count + ' supplied hosts matched' +
      (data.missing.length ? ' • Missing ' + data.missing.join(', ') : '')
    $('results').hidden = false
  } catch(e) {
    $('results').hidden = true
    $('error').textContent = e.message
    for(const key of keys) $(key).textContent = ''
  }
}
form.oninput = render
form.onsubmit = e => e.preventDefault()
$('renew').onclick = () => { renew(); render() }
$('clear').onclick = () => {
  for(const key of ['domain','patterns','current','email']) $(key).value = ''
  $('mode').value = 'testing'
  $('age').value = '86400'
  renew()
  render()
  $('domain').focus()
}
for(const button of document.querySelectorAll('[data-copy]')){
  button.onclick = async () => {
    const node = $(button.dataset.copy)
    try {
      await navigator.clipboard.writeText(node.textContent)
      $('feedback').textContent = button.getAttribute('aria-label') + ' ✓'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(node)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      $('feedback').textContent = 'Text selected. Use your device’s copy command.'
    }
  }
}
$('download').onclick = () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([$('file').textContent],{type:'text/plain'}))
  a.download = 'mta-sts.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
renew()
render()
