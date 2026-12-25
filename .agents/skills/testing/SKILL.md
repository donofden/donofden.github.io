---
name: testing
description: "Validate builds, navigation, responsive behaviour and deployment readiness."
---

# testing

1. Use Ruby from .ruby-version; install from Gemfile.lock and run JEKYLL_ENV=production bundle exec jekyll build.
2. Confirm _site/index.html, representative posts and updated pages exist. Check internal links and test external links where feasible; report existing failures separately.
3. Exercise responsive layouts, mobile menu, keyboard/focus, gallery, tables and relevant JS. Check browser console and missing assets.
4. Inspect generated contents for private or development-only files. Verify PR head checks, then deployment result if authorised. Never report unexecuted checks as passing.
