# DonOfDen website – agent operating instructions

## Scope
This is the **public** personal website repository. Preserve existing pages, URLs, blog posts and galleries. Do not change profile facts, analytics, personal photographs or publish new content without owner direction. Do not place private repository content or credentials here, even on a branch.

## Start here
- Read `.github/copilot-instructions.md` and `.agents/context.md` (architecture, conventions and open work).
- Choose an appropriate role in `.github/agents/` and follow its linked skill in `.agents/skills/`.
- Inspect actual code, default branch, workflows, requirements and existing tests before editing; these take precedence over stale documentation.
- Keep each PR narrow; never force-push, bypass checks or merge unrelated changes. For automated sessions, deploy only when the owner has authorised deployment and validation passes.

## Verification
Use the Ruby version in `.ruby-version` and the locked bundle. Run `bundle install`, `JEKYLL_ENV=production bundle exec jekyll build` and relevant lightweight browser/link/accessibility checks. Retain dependency and deployment gates; reuse the existing smoke test instead of adding expansive new frameworks or brittle fixed topic counts. Report any check not run. Inspect generated `_site` for private material. Never commit `_site`, local tokens or build caches. For security/dependency PRs inspect the full diff and review the current head checks; ensure release/deployment status rather than assuming merge means live.

## FlightDeck
FlightDeck by DonOfDen is a standalone, responsive, static educational section under `/aviation/`. Publish only owner-approved original learning notes, illustrations, animations and practical examples. Never publish training logs, expenses, personal instructor questions or feedback, or proprietary textbook content; do not map or advertise a specific syllabus. Do not claim to provide official instruction or certification. Keep private learning repository separate; use a content allowlist, not recursive copying. Review all content and image provenance before publication. Before any FlightDeck change, read `.agents/flightdeck-publication.md` for the canonical individual-page publishing contract and use the relevant role skills. Preserve semantic, crawlable topic URLs, shared generated navigation/search/sitemap, legacy link compatibility, favicon and consent-based analytics. Confirm exact production deployment plus live validation before calling a change published.

## Search discovery
Preserve the existing sitemap and post-success IndexNow notification workflow; follow `.agents/indexnow.md` for changes, verification, and monitoring. Never send preview/private URLs or notifications before deployment.

## Security
Prefer local, maintained libraries; check advisories and licenses; pin CI actions; minimise tokens and workflow permissions. Escape untrusted metadata, avoid DOM HTML injection and mixed content; use safe external links. Never disclose secrets or retrieve private records for publishing. Record findings in PRs without sensitive details.
