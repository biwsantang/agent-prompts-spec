---
arguments:
  goal: a small standalone library landing page with opening hours and an events link
---

[Open the Maplewood Library landing page](../assets/library-landing.html). It runs directly from disk and shows a seven-day opening schedule. Both Events links jump to the programs section on the same page. The library is fictional, and the hours and programs are labeled as samples.

I kept the existing cream-and-green design, retained the single-column layout for narrow screens, and added visible keyboard focus styles to both navigation destinations.

**Verification.** File-level checks passed for the schedule, internal link targets, semantic markup, focus styles, and narrow-screen CSS. All four text color pairs measured at least 6.22:1 contrast. The Playwright MCP server was unavailable, so browser rendering, keyboard navigation, and mobile layout remain unverified.

I used `engkit:implement` as requested. The exact `designkit:design` and `qakit:test` skills were unavailable, so I used `designkit:design-guideline` and `engkit:design-tests`.
