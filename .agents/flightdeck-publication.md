# FlightDeck publication policy

The portal is an independent learning notebook, not official flight instruction. Existing public baseline (not a limit on separately authorised future topics): aerofoils and angle of attack; airspeed and relative airflow; pressure, camber and downwash; flexible wings; forces and components; ailerons, roll and banking.

- Curate only owner-authorised, original explanatory material and separately reviewed original visuals. No recursive synchronisation from private sources. Do not publish private file paths, personal logs, expenses, lesson dates, questions for instructors, syllabus references or protected textbook extracts.
- Each lesson should use simple prose, prominent bold takeaways, everyday examples, conceptual illustrations, and recall questions with answers. Keep static PNGs visible; put companion GIFs inside optional Advanced details and load them only on expansion.
- Use independent reputable sources for technical fact-checks. Distinguish hypothetical examples from aircraft data. Avoid operational instructions; refer readers to qualified instructors and approved aircraft documentation.
- Publish only completed public-ready topics. Use the existing static HTML/CSS/JS structure, stable topic anchors, mobile navigation, full-text search and accessible native controls. No external script dependencies or analytics inside FlightDeck.
- Inspect all files and links, test the generated website, and confirm CI and deployment before reporting success.

## Incremental publishing

The owner's private study notebook remains canonical. For each expressly authorised topic or batch, prepare a public-only original explanation and review exact content and assets before creating any public branch. Never include the private source paths, references, approval queue, private history, or records in this repository. Do not maintain a duplicate private notebook here. Keep navigation groups conceptual; update sidebar links, overview cards, adjacent links, topic count and matching lesson anchors together. Preserve existing slugs when revising topics. Use only individually verified original illustrations and optional companion animations with neutral filenames and descriptive alt text. Maintain canonical URL and sitemap entry. The existing smoke test derives topic and asset coverage from actual markup; no new testing framework or manually maintained fixed counts required. Report checked live public URL and actual deployment result, not merely a commit.
