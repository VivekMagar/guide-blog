'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const site = 'https://newcomers-guide-blog.netlify.app';
const cities = JSON.parse(fs.readFileSync(path.join(root, 'data', 'cities.json'), 'utf8'));
const videos = JSON.parse(fs.readFileSync(path.join(root, 'data', 'videos.json'), 'utf8'));
const guides = JSON.parse(fs.readFileSync(path.join(root, 'data', 'guides.json'), 'utf8'));
const routes = [
  '/blog/',
  '/cities/',
  ...cities.map((city) => `/cities/${city.slug}/`),
  '/videos/',
  ...videos.map((video) => `/videos/${video.slug || video.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}/`),
  '/jobs/',
  '/job-posting-policy/',
  '/templates/',
  '/templates/payslip/',
  '/templates/employment-contract/',
  '/glossary/',
  '/emergency/',
  ...guides.map((guide) => `/guides/${guide.slug}/`)
];
const failures = [];
let pagesChecked = 0;

function localFile(urlPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(urlPath, site).pathname);
  } catch (error) {
    failures.push(`Invalid internal URL ${urlPath}: ${error.message}`);
    return null;
  }
  let relative = pathname.replace(/^\/+/, '');
  if (!relative || relative.endsWith('/')) relative += 'index.html';
  else if (!path.extname(relative)) relative = path.join(relative, 'index.html');
  return path.join(root, relative);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

['en', 'ne'].forEach((language) => {
  const prefix = language === 'ne' ? '/ne' : '';
  routes.forEach((route) => {
    const urlPath = `${prefix}${route}`;
    const file = localFile(urlPath);
    if (!file || !fs.existsSync(file)) {
      failures.push(`Missing generated page: ${urlPath}`);
      return;
    }
    pagesChecked += 1;
    const source = fs.readFileSync(file, 'utf8');
    const languageCode = /<html lang="(en|ne)">/.exec(source);
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(source);
    const en = /<link rel="alternate" hreflang="en" href="([^"]+)"/.exec(source);
    const ne = /<link rel="alternate" hreflang="ne" href="([^"]+)"/.exec(source);
    const fallback = /<link rel="alternate" hreflang="x-default" href="([^"]+)"/.exec(source);
    const locale = /<meta property="og:locale" content="([^"]+)"/.exec(source);
    const expectedCanonical = `${site}${urlPath}`;
    if (!languageCode || languageCode[1] !== language) failures.push(`${urlPath}: incorrect html language.`);
    if (!canonical || canonical[1] !== expectedCanonical) failures.push(`${urlPath}: incorrect canonical.`);
    if (!en || !ne || !fallback) failures.push(`${urlPath}: incomplete hreflang alternates.`);
    if (canonical && en && ne && canonical[1] !== (language === 'en' ? en[1] : ne[1])) failures.push(`${urlPath}: canonical and language alternate differ.`);
    if (fallback && fallback[1] !== `${site}${route}`) failures.push(`${urlPath}: x-default should point to the English page.`);
    if (!locale || locale[1] !== (language === 'ne' ? 'ne_NP' : 'en_US')) failures.push(`${urlPath}: incorrect og:locale.`);
    if (!/<main[^>]*data-pagefind-body/.test(source)) failures.push(`${urlPath}: missing Pagefind content marker.`);
    if (!fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').includes(`<loc>${expectedCanonical}</loc>`)) failures.push(`${urlPath}: missing from sitemap.`);

    for (const match of source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        JSON.parse(match[1]);
      } catch (error) {
        failures.push(`${urlPath}: invalid JSON-LD (${error.message}).`);
      }
    }

    for (const match of source.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const href = match[1].replace(/&amp;/g, '&');
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const target = localFile(href);
      if (!target || !fs.existsSync(target)) {
        failures.push(`${urlPath}: broken internal link ${href}.`);
        continue;
      }
      const hash = new URL(href, site).hash;
      if (hash) {
        const targetHtml = fs.readFileSync(target, 'utf8');
        const anchor = escapeRegex(decodeURIComponent(hash.slice(1)));
        if (!new RegExp(`(?:id|name)="${anchor}"`).test(targetHtml)) failures.push(`${urlPath}: missing internal anchor ${href}.`);
      }
    }
  });
});

const entryFile = path.join(root, 'pagefind', 'pagefind-entry.json');
const entry = JSON.parse(fs.readFileSync(entryFile, 'utf8'));
const expectedPerLanguage = routes.length;
['en', 'ne'].forEach((language) => {
  if (!entry.languages[language] || entry.languages[language].page_count < expectedPerLanguage) {
    failures.push(`Pagefind ${language} index is missing new pages.`);
  }
});

if (videos.length === 0) {
  const videoHub = fs.readFileSync(path.join(root, 'videos', 'index.html'), 'utf8');
  if (!videoHub.includes('Videos coming soon') || /data-video-id=/.test(videoHub)) failures.push('Empty video state is not rendered safely.');
}

if (JSON.parse(fs.readFileSync(path.join(root, 'data', 'jobs.json'), 'utf8')).length === 0) {
  const jobs = fs.readFileSync(path.join(root, 'jobs', 'index.html'), 'utf8');
  if (!jobs.includes('No verified jobs this week') || !jobs.includes('https://www.ejobs.ro/') ||
      !jobs.includes('https://www.bestjobs.eu/') || !jobs.includes('https://eures.europa.eu/index_en')) {
    failures.push('Empty job state or job search links are missing.');
  }
}

if (failures.length) {
  console.error(`Content validation failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}

console.log(`Validated ${pagesChecked} bilingual pages, links, metadata, structured data, sitemap, and Pagefind indexes.`);
