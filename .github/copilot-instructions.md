# GitHub Copilot instructions

Read root AGENTS.md and .agents/context.md before changes. Use the scoped role files in .github/agents and skills in .agents/skills. The current default branch is master; check workflows and repository settings before deployment. Use .ruby-version and Gemfile.lock as source of truth. Preserve personal site URLs and content unless explicitly requested. Never publish private FlightDeck content. Follow the verification and security gates in AGENTS.md.

The main homepage uses index.html and _includes; shared layout/navigation are _layouts/default.html and _includes/leftmenu.html. New blog posts go in _posts/YYYY-MM-DD-title.md with post front matter; update quotes via _data/quotes.yml and public projects via the explicit cards in _includes/projects.html; verify visibility and never list private or unverified repositories. Use `make build` or the locked Jekyll command for production validation. Record architecture changes in .agents/context.md.
