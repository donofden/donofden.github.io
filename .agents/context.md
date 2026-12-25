# Repository context

## Architecture (observed 2026-12-25)
- Production domain: donofden.com (CNAME); default branch: master.
- Static Jekyll site. Gemfile pins github-pages 232; Ruby version file specifies 3.3.11; lockfile controls resolved gems.
- index.html assembles sections in _includes; _layouts/default.html is the shared sidebar and shell, _layouts/post.html the article layout.
- _includes/leftmenu.html is navigation; header/footer manage assets; _config.yml has project allowlist; _data/quotes.yml holds quotes.
- _posts/ carries Markdown blog posts; blog/, travels/, gallery/, cv/ and other existing pages must retain stable URLs.
- css/, sass/, js/, images/, fonts/ contain legacy theme and vendored assets. Avoid broad edits to unrelated pages.
- Workflows: deploy.yml, dependency-review.yml, link-check.yml, auto-label.yml and release-drafter.yml. Confirm Pages source and environment settings separately; they cannot be inferred from these files.

## Open engineering work
- Maintain dependency updates and confirm full Jekyll build for every PR.
- Inventory vendored assets, including jQuery 2.1.4, Bootstrap JS/CSS 3.3.5, DataTables 1.10.19 and Modernizr 2.6.2. Verify advisories, upgrade or remove safely, and regression-test menu/gallery/table behaviour.
- Audit remote resources, analytics/privacy, legacy publication shell scripts and Docker image; do not execute legacy publishing scripts without authorised review.
- Review default-branch protection and required checks with owner. Verify Pages hosting mode, HTTPS enforcement and deployment status.
- Future: personal website refresh, GitHub profile separately, then FlightDeck. No content launch until owner review.

## Record changes
Update this file when architecture, tooling, decisions or verified outstanding work changes. Record date, rationale, evidence and follow-up. Do not store personal/private data here.
