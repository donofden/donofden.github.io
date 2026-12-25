---
name: code-review
description: "Independently review PR diffs, correctness and release risks."
---

# code-review

1. Review the actual PR diff, base/head SHA and author; inspect related source and latest CI results.
2. Prioritise regressions, security, accessibility, privacy, content validity and missing tests. Cite paths and actionable fixes.
3. Check dependency and workflow changes for compatibility and least privilege. Preserve URLs and avoid unrelated edits.
4. Report blocking findings or explicit no-blocker decision with evidence and limitations. Merge only with owner authorisation, current successful checks and no blocking findings.
