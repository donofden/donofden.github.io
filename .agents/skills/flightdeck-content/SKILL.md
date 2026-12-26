---
name: flightdeck-content
description: "Prepare approved original FlightDeck learning content for the public site."
---

# flightdeck-content

1. Accept only owner-approved original learning notes and assets. Do not pull the entire private repository into this public repository.
2. Exclude flight logs, expense records, instructor questions and feedback, personal data, copyrighted textbook extracts and specific syllabus mapping. Check both source and generated output.
3. Organise by conceptual hierarchy, with plain-language explanations, everyday examples, key takeaways, static illustrations and optional expandable animations; preserve accessibility.
4. Verify factual aviation concepts against reliable sources; distinguish personal educational notes from operational instruction. Avoid official-course or certification claims.
5. Follow `.agents/flightdeck-publication.md` as the canonical publishing contract: create/revise the real `aviation/<slug>/index.html` page with shared `flightdeck` layout and complete front matter. Navigation, cards, search, sitemap and shared favicon derive from that architecture; preserve permanent slugs/legacy redirects and update contextual links. Independently review content, references and original asset provenance.
6. Confirm approved scope before creating a public branch; publish only reviewed public material. Verify generated site, current PR checks and exact production deploy with live canonical URL, nav, images, metadata and sitemap. Preserve visitor analytics consent and no private data. No recursive sync, private paths, duplicate concepts or independent scheduled public writes.
