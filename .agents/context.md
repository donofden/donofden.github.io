# Repository context

## Architecture (observed 2026-12-25)
- Production domain: donofden.com (CNAME); default branch: master.
- Static Jekyll site. Gemfile pins github-pages 232; Ruby version file specifies 3.3.11; lockfile controls resolved gems.
- index.html assembles sections in _includes; _layouts/default.html is the shared sidebar and shell, _layouts/post.html the article layout.
- _includes/leftmenu.html is navigation; header/footer manage assets; _includes/projects.html explicitly curates public projects; _data/quotes.yml holds quotes.
- _posts/ carries Markdown blog posts; blog/, travels/, gallery/, cv/ and other existing pages must retain stable URLs.
- css/, sass/, js/, images/, fonts/ contain legacy theme and vendored assets. Avoid broad edits to unrelated pages.
- Workflows: deploy.yml, dependency-review.yml, link-check.yml, auto-label.yml and release-drafter.yml. Confirm Pages source and environment settings separately; they cannot be inferred from these files.

## Open engineering work
- Maintain dependency updates and confirm full Jekyll build for every PR.
- Main site: jQuery 3.7.1, Bootstrap 3.4.1 CSS only. Bootstrap JavaScript removed from shared pages; navigation uses scoped code; education uses native details. Sources: upstream jquery/jquery-dist@3.7.1, DataTables/Dist-DataTables(-DataTables)@1.13.11 and twbs/bootstrap@v3.4.1. Remaining: review old gallery/animation plugins, Modernizr and legacy standalone microsite; migrate Bootstrap CSS in a separate redesign.
- Modern homepage and Insights CSP restrict script sources to local files and existing Google Analytics hosts; other legacy shared pages retain object/base/form restrictions and upgrade insecure requests. FlightDeck has a scoped CSP allowing local assets and owner-authorised Google Analytics endpoints only after opt-in loading. Review remaining external resources, analytics/privacy, legacy publication scripts and Docker image. Verify public Maps browser key has HTTP-referrer and API restrictions in Google Cloud; do not rotate without owner coordination.
- Review default-branch protection and required checks with owner. Verify Pages hosting mode, HTTPS enforcement and deployment status.
- FlightDeck owner-directed launch: standalone static page at `/aviation/` with scoped CSS and vanilla JavaScript. The existing baseline covers original flight-principles notes, reviewed standalone illustrations/animations and general revision questions; future topics must be expressly owner-approved and reviewed individually; no training records, syllabus mapping, textbook extracts, instructor questions or private links.

## Record changes
Update this file when architecture, tooling, decisions or verified outstanding work changes. Record date, rationale, evidence and follow-up. Do not store personal/private data here.

- CI includes pinned browser smoke tooling and real Chromium checks for homepage, sidebar, education, blog search and gallery. External services are intentionally blocked during smoke testing.

- 2026-12-25: DonOfDen 2.0 initial refresh uses a static hero, updated navigation and public-only projects; uncompleted education removed at owner direction. Legacy routes and FlightDeck remain unchanged. Shared styling is in css/donofden-v2.css; keep private projects and records out of the public site. Continue performance and security work separately.

- 2026-12-25: Professional profile refresh uses a data-driven career timeline, native details disclosures, capability cards and education status. All existing roles retained; public award highlighted. Keep private projects and learning records out of this repository. Regression tests cover the new disclosures and unchanged navigation.

- 2026-12-25: Insights uses a static Jekyll grid, dependency-free title/description/topic filtering and a readable article layout. Existing post permalinks and Atom entry IDs stay intact. Public projects are explicitly curated (no fallback to all repositories). Shared metadata includes canonical URLs and article-specific social metadata. Modern pages omit legacy carousel/gallery/table assets; legacy gallery retains its plugin. Temporal is included alongside Airflow. Remaining opportunities: measure real-user performance, review historical technical examples and legacy route dependencies.

- 2026-12-25: Phase 4 maintenance: keep a single lightweight build/browser smoke flow and existing dependencies/link checks, with dynamic FlightDeck topic/asset checks for growth. FlightDeck is a Jekyll sitemap page while retaining its standalone design; add production canonical/social preview. Modern homepage and Insights avoid unused external font requests and enforce a scoped script allowlist. Existing analytics initialization moved to a local file without changing its measurement ID. LinkedIn is the channel for new thought-leadership posts; Insights archive stays intact. Monitor live metadata, SEO and performance with verified evidence; do not infer rankings or Core Web Vitals. Repository ruleset read shows deletion protection only; alert endpoints unavailable through current connection. Owner review required for settings/access changes. Historical article content and legacy routes preserved.

- 2026-12-26: Owner explicitly requested Google Analytics in FlightDeck, using the same GA4 measurement ID as the main site. Its tag loads only after a visitor opts in; no tag is loaded on decline. Separate flightdeck_topic_view and aircraft/animation interaction events use allowlisted identifiers; no search text. Preserve the consent controls and limited CSP. GA property configuration and live reporting are separate from repository checks.

- 2026-12-26: FlightDeck migrated from fragment-only navigation to individual static Jekyll topic pages under `/aviation/<slug>/`. Shared `_layouts/flightdeck.html` derives navigation and metadata from topic front matter; overview cards and `/aviation/search.json` derive from the same pages. Existing fragment links redirect to matching routes for visitors. Topic pages are included in the sitemap by Jekyll, and FlightDeck has shared SVG/PNG favicons. Future topics use the same layout, stable slug, group/order, description and image. Analytics uses canonical paths and retains opt-in behaviour.

- 2026-12-26: Publishing/maintenance contract consolidated after permanent URL migration (PR #62, verified production). `.agents/flightdeck-publication.md` is the canonical public implementation and release checklist; root/Copilot instructions and all seven role skills/agents route to it. Reconcile current instructions whenever the architecture changes; maintain generated navigation/search/sitemap, favicon, consent and exact-head/deployment validation. Actual Search Console indexing and GA report access remain unverified.

- 2026-12-27: Owner-authorised IndexNow automation for all public DonOfDen pages, including FlightDeck. See `.agents/indexnow.md`. Google sitemap submission reported completed by owner; Search Console processing/indexing not independently verified. Bing dashboard access remains separate.
