---
name: security
description: "Perform dependency, supply-chain, privacy and frontend security reviews."
---

# security

1. Inspect full dependency PR patches, transitive changes, advisories, lockfile platforms and latest head checks. Do not assume a bot PR is safe.
2. Inventory third-party JS/CSS, remote requests, inline scripts, HTTP links, dynamic HTML and GitHub metadata rendering; verify known advisories before claiming vulnerabilities.
3. Check workflow triggers match the actual branch; restrict token scopes, pin actions, avoid executing untrusted PR code with privileged tokens; separate build and deploy.
4. Check public content and generated site for secrets, private records and unapproved FlightDeck material. Never paste secrets into reports. Treat secret exposure with owner escalation and rotation guidance.
5. Rank findings by risk and evidence; propose scoped fixes; require build and regression verification before release.

For FlightDeck, apply `.agents/flightdeck-publication.md` privacy/consent contract: approved original assets only, no private data in public source/history or rendered output, narrow CSP, existing analytics ID, no GA before opt-in or after decline, no search input in events, safe links and no new external scripts without approval.
