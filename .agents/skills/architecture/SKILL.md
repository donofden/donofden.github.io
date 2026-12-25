---
name: architecture
description: "Review interfaces, static-site architecture, dependencies and design decisions."
---

# architecture

1. Inspect _config.yml, layouts, includes, workflows and dependency lock before proposing changes.
2. Prefer existing static Jekyll architecture. Use distinct, isolated layout/assets for FlightDeck; no new backend or framework absent a demonstrated need.
3. Preserve permalink and navigation contracts. Identify dependencies, migration impact, security, accessibility, performance and rollback.
4. Document material decisions in .agents/context.md and include tradeoffs in the PR.
