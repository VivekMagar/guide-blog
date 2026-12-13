# Review needed before publication

## Nepali translations for native-reader review

- City hub and Bucharest, Cluj-Napoca, Brașov, and Constanța page text.
- City place filters, community-maintained-list notice, Netlify suggestion form, empty states, and source labels.
- Video hub, video empty state, and all eight draft outlines in `docs/video-scripts.md`.
- The Nepali emergency contacts page and its descriptions of the official contact pages.
- Jobs of the week, job-policy page, suspicious-listing report instructions, and job empty state.
- Templates hub, sample payslip explanations and checklist, sample contract clauses and checklist.
- Every Nepali term and explanation in `data/glossary.json`.
- Any new Nepali text entered in `data/videos.json`, `data/guides.json`, or a `.ne.md` guide.

## Facts a person must verify

- The four transport-operator links and city-hall URLs in `data/cities.json` still resolve and remain official.
- City-specific IGI office locations, hospital/health service locations, and opening/contact details before adding them to `data/places.json`. Only the official national IGI and CNAS links are provided until a city-specific source is checked.
- Every suggested grocery, place of worship, community group, and event before publication. `data/places.json` is intentionally empty.
- The current legal interpretation and applicable payroll calculations for CAS, CASS, income tax, personal deduction, overtime, meal vouchers, housing deductions, and net pay before adding numeric examples. Do not alter the existing `data/rates.json`.
- The existing site's stated gross salary minimums and whether any later legal changes affect job validation before changing `scripts/validate-jobs.js`.
- The contract wording, work schedule, leave, probation, notice, accommodation, and termination explanations against current official sources before treating them as legal advice. This guide intentionally does not cite Labour Code article numbers.
- Confirm current Romanian Labour Code (Codul muncii) wording before adding any clause-specific legal claims. No article numbers are cited in the sample guide.
- Every job source, employer identity, gross salary, dates, status, and any worker-fee language before publishing a listing. `data/jobs.json` is intentionally empty.
- Confirm that the official DOFE and Nepal Police CIB contact pages continue to provide current contact options. The emergency page publishes only 112 as a phone number; its official EU source was checked on 2026-12-13.
- YouTube IDs, publication dates, transcripts, and guide relationships before adding a video. `data/videos.json` is intentionally empty.
- All site content's review dates when a human review has actually happened. Generated dates are not a substitute for review.
