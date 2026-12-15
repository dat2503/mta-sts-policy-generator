# MTA-STS policy generator

[Live tool](https://dat2503.github.io/mta-sts-policy-generator/) • [RFC 8461](https://www.rfc-editor.org/rfc/rfc8461.html) • [RFC 8460](https://www.rfc-editor.org/rfc/rfc8460.html)

Static browser-only generator. Supports ASCII fully qualified hostnames, single-label wildcards and one simple reporting mailbox. No DNS, SMTP or HTTPS checks. Compare supplied hosts and independently verify deployment before enforcement.

Run `node test.mjs` with Node 22. Serve docs/ over localhost or HTTPS. No dependency install or compilation required. GitHub Pages publishes main /docs. Update canonical, Open Graph, sitemap, robots and llms URLs before changing hosts. On project Pages, robots.txt is project-relative and cannot control origin-wide crawling.
