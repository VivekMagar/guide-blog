# Content guide

The site is static. Edit the JSON or Markdown source files, then run `npm run build` before publishing. The generator writes ordinary HTML pages; keep generated pages committed so the site still works as static files.

## Add a city

1. Add a city object to `data/cities.json`. Use a unique lowercase `slug`, English and Nepali names and introductions, official transport and city-hall URLs, and `lastChecked` in `YYYY-MM-DD` format.
2. Add verified places to `data/places.json`. Each object needs `city`, `category` (`grocery`, `worship`, `community`, or `office`), `name`, `address`, `mapUrl`, `website`, `sourceUrl`, `lastChecked`, and `notes`. Leave a value empty until a person verifies it from a public source.
3. Run `npm run build`. The city hub and English/Nepali city pages are regenerated.

## Add a place

1. Add a place object to `data/places.json` and use the exact city slug from `data/cities.json`.
2. Include a working `sourceUrl` and the date a person checked it. Never treat a suggestion form submission as verified or publish it without review.
3. Run `npm run build` and review both language versions.

## Add a video

1. Add a `youtubeId`, English and Nepali titles and summaries, a Nepali transcript, a related guide path, and a `publishedDate` to `data/videos.json`.
2. Use only a real video ID from the channel owner. Do not publish a draft or an unverified transcript. Video pages use a click-to-load, privacy-enhanced embed.
3. Run `npm run build`, then check the video and its related guide in both languages.

## Add a job

1. Add a listing to `data/jobs.json` with `id`, `title`, `employer`, `city`, `sector`, `grossSalaryRon`, `contractType`, `sourceUrl`, `postedDate`, `expiryDate`, and `status` (`verified` or `active` to display).
2. Confirm the original listing, employer, salary, and dates before publishing. Link directly to the employer or established job portal. Never publish worker-paid fees or a listing that asks workers to pay.
3. Run `npm run validate:jobs` and `npm run build`. Expired listings are hidden automatically; remove or update listings that are no longer valid.

## Add a glossary term

1. Add Romanian, English, Nepali, and short explanations in both languages to `data/glossary.json`.
2. Use the existing glossary term as an anchor in relevant guide content when useful.
3. Run `npm run build` and ask a native Nepali reader to review the translation.

## Add a written guide

1. Add a metadata record to `data/guides.json` with a unique `slug`, English and Nepali titles/descriptions, a `lastReviewed` date, and source URLs.
2. Add `content/guides/<slug>.en.md` and `content/guides/<slug>.ne.md`. Use simple Markdown headings, paragraphs, and lists. Include a Sources section and do not state an unchecked fact as current.
3. Run `npm run build`, then review the generated pages, language links, and sources.

## Mark a page as reviewed

After a person checks every factual claim and source, update that page's `lastReviewed` (or `lastChecked` for a place) date to `YYYY-MM-DD`. Recheck broken links and ask a native Nepali reader to review the Nepali version. A build date alone is not a review date.

## Publishing checklist

- Run `npm run build` and check its job-data validation.
- Check the English and Nepali pages, source links, mobile layout, and language switcher.
- Keep place and job submissions unpublished until manually verified.
- Update the relevant review notes in `docs/review-needed.md` as checks are completed.
