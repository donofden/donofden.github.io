---
name: implementation
description: "Implement focused Jekyll, HTML, CSS and JavaScript changes."
---

# implementation

1. Inspect existing conventions and target files; develop on a scoped branch.
2. Prefer Liquid includes for shared structure and accessible semantic HTML, scoped CSS and vanilla JS for new FlightDeck features. Do not introduce libraries unnecessarily.
3. Do not edit minified vendor assets by hand; update from verified sources with license/version evidence.
4. Build with locked gems, check relevant routes, desktop/mobile, keyboard navigation and regressions. Report gaps and submit a small PR.

For FlightDeck, follow `.agents/flightdeck-publication.md`: create/revise the canonical topic file, not an article on the overview; let shared metadata generate discovery. Preserve shared favicon, SEO, legacy redirects, consent controls and scoped scripts. Update applicable repository instructions when architecture changes.
