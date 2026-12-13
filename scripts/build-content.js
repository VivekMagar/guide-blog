'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const site = 'https://newcomers-guide-blog.netlify.app';
const reviewed = '2026-12-13';
const categories = {
  en: { grocery: 'Grocery', worship: 'Places of worship', community: 'Community groups and events', office: 'Office' },
  ne: { grocery: 'किराना पसल', worship: 'धार्मिक स्थल', community: 'समुदाय समूह र कार्यक्रम', office: 'कार्यालय' }
};

function readJson(name) {
  const file = path.join(root, 'data', name);
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`Unable to read ${name}: ${error.message}`);
  }
}

function html(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonLd(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function href(value) {
  const text = String(value || '').trim();
  return /^https?:\/\//i.test(text) || /^\/(?!\/)/.test(text) ? text : '';
}

function link(url, label, external) {
  const target = href(url);
  if (!target) return '';
  return `<a href="${html(target)}"${external || /^https?:\/\//i.test(target) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${html(label)}</a>`;
}

function writePage(file, page) {
  const enPath = page.path.startsWith('/ne/') ? page.path.slice(3) : page.path;
  const nePath = `/ne${enPath}`;
  const enUrl = `${site}${enPath}`;
  const neUrl = `${site}${nePath}`;
  const language = page.lang;
  const isNepali = language === 'ne';
  const canonical = isNepali ? neUrl : enUrl;
  const title = page.title;
  const description = page.description;
  const schema = page.schema
    ? `<script type="application/ld+json">${jsonLd(page.schema)}</script>`
    : '';
  const nav = isNepali
    ? [
      ['/ne/start-here/', 'यहाँबाट सुरु गर्नुहोस्'],
      ['/ne/send-money/', 'पैसा पठाउनुहोस्'],
      ['/ne/tools/', 'उपकरणहरू'],
      ['/ne/community/', 'समुदाय'],
      ['/ne/blog/', 'गाइड र ब्लग']
    ]
    : [
      ['/start-here/', 'Start Here'],
      ['/send-money/', 'Send Money'],
      ['/tools/', 'Tools'],
      ['/community/', 'Community'],
      ['/blog/', 'Guides & Blog']
    ];
  const footerLinks = isNepali
    ? [
      ['/ne/cities/', 'सहर गाइड'],
      ['/ne/videos/', 'नेपाली भिडियो'],
      ['/ne/jobs/', 'रोजगारी'],
      ['/ne/templates/', 'सम्झौता र तलब पर्ची'],
      ['/ne/glossary/', 'शब्दावली'],
      ['/ne/job-posting-policy/', 'रोजगार विज्ञापन नीति']
    ]
    : [
      ['/cities/', 'City guides'],
      ['/videos/', 'Nepali videos'],
      ['/jobs/', 'Jobs'],
      ['/templates/', 'Contract & payslip guides'],
      ['/glossary/', 'Glossary'],
      ['/job-posting-policy/', 'Job posting policy']
    ];
  const langHref = isNepali ? enUrl : neUrl;
  const langLabel = isNepali ? 'English' : 'नेपाली';
  const langCode = isNepali ? 'en' : 'ne';
  const locale = isNepali ? 'ne_NP' : 'en_US';
  const content = `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${html(title)} — Sathi Romania</title>
  <meta name="description" content="${html(description)}">
  <link rel="canonical" href="${html(canonical)}">
  <link rel="alternate" hreflang="en" href="${html(enUrl)}">
  <link rel="alternate" hreflang="ne" href="${html(neUrl)}">
  <link rel="alternate" hreflang="x-default" href="${html(enUrl)}">
  <meta property="og:type" content="${html(page.ogType || 'website')}">
  <meta property="og:title" content="${html(title)}">
  <meta property="og:description" content="${html(description)}">
  <meta property="og:url" content="${html(canonical)}">
  <meta property="og:site_name" content="Sathi Romania">
  <meta property="og:locale" content="${locale}">
  <meta property="og:locale:alternate" content="${isNepali ? 'en_US' : 'ne_NP'}">
  <meta property="og:image" content="${site}/assets/images/og-image.png">
  <link rel="stylesheet" href="/assets/css/style.css">
  ${schema}
  ${page.print ? '<style>@media print{.site-header,.site-footer,.skip-link,.language-suggestion,.community-share-links,.btn,.no-print{display:none!important}body{display:block;background:#fff;color:#000}.container{max-width:none;padding:0}.card,.guide-card{break-inside:avoid;border:1px solid #777}a{color:#000;text-decoration:underline}main{padding:0}}</style>' : ''}
</head>
<body data-slug="${html(page.slug || 'content')}">
  <a href="#main-content" class="skip-link">${isNepali ? 'मुख्य सामग्रीमा जानुहोस्' : 'Skip to main content'}</a>
  <header class="site-header" data-pagefind-ignore>
    <div class="container header-inner">
      <a href="${isNepali ? '/ne/' : '/'}" class="brand" aria-label="Sathi Romania">
        <span class="brand-flag">🇷🇴 🇳🇵</span><span class="brand-text">${isNepali ? 'साथी रोमानिया' : 'Sathi Romania'}</span><span class="brand-sub">Expat Guide</span>
      </a>
      <nav class="site-nav" aria-label="${isNepali ? 'मुख्य नेभिगेसन' : 'Main navigation'}">
        ${nav.map((item) => `<a href="${item[0]}" class="nav-link">${item[1]}</a>`).join('\n        ')}
      </nav>
      <div class="header-actions">
        <div class="lang-switch" role="group" aria-label="${isNepali ? 'भाषा' : 'Language'}">
          <a href="${isNepali ? enUrl : canonical}" class="lang-btn${isNepali ? '' : ' active'}" lang="en" hreflang="en">English</a>
          <a href="${isNepali ? canonical : neUrl}" class="lang-btn${isNepali ? ' active' : ''}" lang="ne" hreflang="ne">नेपाली</a>
        </div>
        <button type="button" class="theme-toggle-btn" id="theme-toggle-btn" onclick="toggleTheme()" aria-label="${isNepali ? 'थिम बदल्नुहोस्' : 'Toggle dark/light mode'}"><span class="theme-icon" id="theme-icon"></span></button>
        <button type="button" class="mobile-nav-toggle" aria-expanded="false" aria-label="${isNepali ? 'मोबाइल मेनु खोल्नुहोस्' : 'Toggle mobile menu'}"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>
  <div class="mobile-nav-drawer" aria-label="${isNepali ? 'मोबाइल नेभिगेसन' : 'Mobile navigation'}" data-pagefind-ignore>
    ${nav.map((item) => `<a href="${item[0]}" class="nav-link">${item[1]}</a>`).join('\n    ')}
  </div>
  <main id="main-content" data-pagefind-body>
    ${page.body}
  </main>
  <footer class="site-footer" data-pagefind-ignore>
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand"><span class="brand-flag">🇷🇴 🇳🇵</span><span>${isNepali ? 'साथी रोमानिया' : 'Sathi Romania'}</span></div>
          <p>${isNepali ? 'रोमानियामा रहेका नेपाली कामदारका लागि निःशुल्क जानकारी र उपयोगी गाइड।' : 'Free practical information and guides for Nepalese workers in Romania.'}</p>
        </div>
        <div class="footer-col">
          <div class="footer-col-title">${isNepali ? 'उपयोगी लिङ्कहरू' : 'Useful links'}</div>
          <ul class="footer-links">
            ${footerLinks.map((item) => `<li><a href="${item[0]}">${item[1]}</a></li>`).join('\n            ')}
            <li><a href="${isNepali ? '/ne/emergency/' : '/emergency/'}">${isNepali ? 'आपतकालीन सम्पर्क' : 'Emergency contacts'}</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-title">${isNepali ? 'कानुनी र पारदर्शिता' : 'Legal & transparency'}</div>
          <ul class="footer-links">
            <li><a href="${isNepali ? '/ne/privacy/' : '/privacy/'}">${isNepali ? 'गोपनीयता नीति' : 'Privacy policy'}</a></li>
            <li><a href="${isNepali ? '/ne/terms/' : '/terms/'}">${isNepali ? 'प्रयोगका सर्त र अस्वीकरण' : 'Terms & disclaimer'}</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-disclaimers">
        <p>${isNepali ? 'कानुनी अस्वीकरण: यो साइटको जानकारी शैक्षिक प्रयोजनका लागि मात्र हो; यसले कानुनी, वित्तीय वा अध्यागमन सल्लाह दिँदैन।' : 'Legal disclaimer: Site materials are for informational and educational purposes only and are not legal, financial, or immigration advice.'}</p>
      </div>
      <div class="footer-bottom"><p>© 2026 Sathi Romania</p></div>
      <div class="lang-switch footer-language-switch" role="group" aria-label="${isNepali ? 'भाषा' : 'Language'}">
        <a href="${isNepali ? enUrl : canonical}" class="lang-btn${isNepali ? '' : ' active'}" lang="en" hreflang="en">English</a>
        <a href="${isNepali ? canonical : neUrl}" class="lang-btn${isNepali ? ' active' : ''}" lang="ne" hreflang="ne">नेपाली</a>
      </div>
    </div>
  </footer>
  <script>window.__NEWSLETTER_ENDPOINT__="";window.__SATHI_ANALYTICS_CONFIG__={enabled:false,domain:"newcomers-guide-blog.netlify.app"};</script>
  <script src="/assets/js/site.js"></script>
  <script src="/assets/js/content-pages.js"></script>
</body>
</html>
`;
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
}

function reviewPanel(lang, sources) {
  const isNepali = lang === 'ne';
  return `<section class="card" aria-labelledby="review-title">
    <h2 id="review-title">${isNepali ? 'समीक्षा र स्रोत' : 'Review and sources'}</h2>
    <p><strong>${isNepali ? 'अन्तिम समीक्षा:' : 'Last reviewed:'}</strong> ${reviewed}</p>
    <h3>${isNepali ? 'स्रोतहरू' : 'Sources'}</h3>
    <ul>${sources.map((source) => `<li>${link(source.url, source.label)} — ${isNepali ? 'अन्तिम जाँच:' : 'Last checked:'} ${html(source.date || reviewed)}</li>`).join('')}</ul>
    <p><a href="${isNepali ? '/ne/community/#community-share-form' : '/community/#community-share-form'}">${isNepali ? 'त्रुटि देखाउनुस्' : 'Report an error'}</a></p>
  </section>`;
}

function disclaimer(lang) {
  return `<p class="table-note">${lang === 'ne'
    ? 'यो सामान्य जानकारी मात्र हो, कानुनी सल्लाह होइन। व्यक्तिगत अवस्थाका लागि आधिकारिक निकाय वा योग्य सल्लाहकारसँग पुष्टि गर्नुहोस्।'
    : 'This is general information, not legal advice. Check your individual situation with an official body or qualified adviser.'}</p>`;
}

function cards(items, lang, render) {
  return `<div class="guides-grid">${items.map((item) => render(item, lang)).join('')}</div>`;
}

function cityPlaceCard(place, city, lang) {
  const isNepali = lang === 'ne';
  const category = categories[lang][place.category] || place.category;
  const name = isNepali && place.nameNe ? place.nameNe : place.name;
  const notes = isNepali && place.notesNe ? place.notesNe : place.notes;
  const mapLink = place.mapUrl ? link(place.mapUrl, isNepali ? 'नक्सामा खोल्नुहोस्' : 'Open in Maps', true) : '';
  const website = place.website ? link(place.website, isNepali ? 'वेबसाइट' : 'Website', true) : '';
  const source = place.sourceUrl ? link(place.sourceUrl, isNepali ? 'स्रोत' : 'Source', true) : '';
  return `<article class="guide-card" data-place-card data-city="${html(city.slug)}" data-category="${html(place.category)}">
    <span class="guide-card-tag">${html(category)}</span>
    <h3 class="guide-card-title">${html(name || '')}</h3>
    ${place.address ? `<p class="guide-card-desc">${html(place.address)}</p>` : ''}
    ${notes ? `<p class="guide-card-desc">${html(notes)}</p>` : ''}
    <div class="guide-card-meta">${[mapLink, website, source].filter(Boolean).join(' · ')}</div>
    ${place.lastChecked ? `<p class="table-note">${isNepali ? 'अन्तिम जाँच:' : 'Last checked:'} ${html(place.lastChecked)}</p>` : ''}
  </article>`;
}

function cityPages(cities, places) {
  const cityCards = (lang) => cards(cities, lang, (city) => `<article class="guide-card">
    <span class="guide-card-tag">${lang === 'ne' ? 'सहर गाइड' : 'City guide'}</span>
    <h2 class="guide-card-title"><a href="${lang === 'ne' ? '/ne' : ''}/cities/${html(city.slug)}/">${html(lang === 'ne' ? city.nameNe : city.name)}</a></h2>
    <p class="guide-card-desc">${html(lang === 'ne' ? city.introNe : city.introEn)}</p>
    <div class="guide-card-meta">${link(lang === 'ne' ? '/ne/cities/' : '/cities/', lang === 'ne' ? 'सबै सहर' : 'All cities')}</div>
  </article>`);

  ['en', 'ne'].forEach((lang) => {
    const isNepali = lang === 'ne';
    const cardsHtml = cityCards(lang);
    const body = `<section class="container">
      <header class="section-header section-header--display">
        <h1 class="section-title section-title--display">${isNepali ? 'रोमानियाका सहर गाइड' : 'City guides in Romania'}</h1>
        <p class="section-sub">${isNepali ? 'सहरका आधिकारिक सेवा र समुदायले सुझाएका ठाउँहरू खोज्नुहोस्।' : 'Find official city services and community-suggested places.'}</p>
      </header>
      ${cardsHtml}
      <p class="table-note">${isNepali ? 'यो समुदायले मिलेर अद्यावधिक गर्ने सूची हो, कुनै व्यवसायको समर्थन होइन। ठाउँको समय परिवर्तन हुन वा बन्द हुन सक्छ।' : 'This is a community-maintained list, not an endorsement. Places may change hours or close.'}</p>
      ${reviewPanel(lang, cities.flatMap((city) => [
        { label: `${city.transportName} official transport website`, url: city.transportUrl, date: city.lastChecked },
        { label: `${city.cityHallName} official city website`, url: city.cityHallUrl, date: city.lastChecked }
      ]))}
      ${disclaimer(lang)}
    </section>`;
    writePage(`${isNepali ? 'ne/' : ''}cities/index.html`, {
      path: `${isNepali ? '/ne' : ''}/cities/`, lang, slug: 'cities',
      title: isNepali ? 'सहर गाइड' : 'City guides',
      description: isNepali ? 'रोमानियाका सहरका आधिकारिक सेवा र समुदायले सुझाएका ठाउँहरू।' : 'Official local services and community-maintained place listings in Romanian cities.',
      body, schema: { '@context': 'https://schema.org', '@type': 'ItemList', name: isNepali ? 'सहर गाइड' : 'Sathi Romania city guides', itemListElement: cities.map((city, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site}${isNepali ? '/ne' : ''}/cities/${city.slug}/` })) }
    });

    cities.forEach((city) => {
      const entries = places.filter((place) => place.city === city.slug && place.name && place.sourceUrl && place.lastChecked);
      const filters = Object.keys(categories[lang]).map((key) => `<option value="${key}">${categories[lang][key]}</option>`).join('');
      const citySources = [
        { label: isNepali ? `${city.transportNameNe} आधिकारिक वेबसाइट` : `${city.transportName} official website`, url: city.transportUrl, date: city.lastChecked },
        { label: isNepali ? `${city.cityHallNameNe} आधिकारिक वेबसाइट` : `${city.cityHallName} official website`, url: city.cityHallUrl, date: city.lastChecked },
        ...(city.hospitalUrl ? [{ label: isNepali ? city.hospitalNameNe : city.hospitalName, url: city.hospitalUrl, date: city.lastChecked }] : []),
        { label: 'Inspectoratul General pentru Imigrări (IGI)', url: 'https://igi.mai.gov.ro/', date: city.lastChecked },
        { label: 'Casa Națională de Asigurări de Sănătate (CNAS)', url: 'https://cnas.ro/', date: city.lastChecked }
      ];
      const sections = `<section class="container">
        <p><a href="${isNepali ? '/ne/cities/' : '/cities/'}">← ${isNepali ? 'सबै सहर' : 'All cities'}</a></p>
        <header class="section-header section-header--display">
          <h1 class="section-title section-title--display">${html(isNepali ? city.nameNe : city.name)}</h1>
          <p class="section-sub">${html(isNepali ? city.introNe : city.introEn)}</p>
        </header>
        <article class="guide-content">
          <section class="card">
            <h2>${isNepali ? 'आउजाउ' : 'Getting around'}</h2>
            <p>${isNepali ? 'यात्रा गर्नुअघि मार्ग, सेवा सूचना र भाडा सम्बन्धी हालको जानकारी यातायात सञ्चालकको आधिकारिक वेबसाइटमा जाँच्नुहोस्।' : 'Before travelling, check current routes, service notices, and fare information on the official transport operator website.'}</p>
            <p>${link(city.transportUrl, isNepali ? city.transportNameNe : city.transportName, true)}</p>
            <p class="table-note">${isNepali ? 'स्रोत अन्तिम जाँच:' : 'Source last checked:'} ${html(city.lastChecked)}</p>
          </section>
          <section class="card">
            <h2>${isNepali ? 'स्थानीय आधिकारिक सेवा' : 'Official local services'}</h2>
            <ul>
              <li>${link(city.cityHallUrl, isNepali ? city.cityHallNameNe : city.cityHallName, true)} — ${isNepali ? 'आधिकारिक वेबसाइट' : 'official website'}</li>
              ${city.hospitalUrl ? `<li>${link(city.hospitalUrl, isNepali ? city.hospitalNameNe : city.hospitalName, true)} — ${isNepali ? 'अस्पतालको आधिकारिक वेबसाइट' : 'official hospital website'}</li>` : ''}
              <li>${link('https://igi.mai.gov.ro/', 'IGI — Romanian General Inspectorate for Immigration', true)}</li>
              <li>${link('https://cnas.ro/', 'CNAS — National Health Insurance House', true)}</li>
            </ul>
            <p>${isNepali ? 'सहरविशेष IGI कार्यालयको ठेगाना पुष्टि भएपछि मात्र थपिनेछ। अस्पतालको हालको समय र सम्पर्क विवरणका लागि आधिकारिक वेबसाइट जाँच्नुहोस्।' : 'A city-specific IGI office address will be added only after it is confirmed. Check hospital websites for current hours and contact details.'}</p>
          </section>
          <section class="card">
            <h2>${isNepali ? 'पसल, धार्मिक स्थल, समुदाय समूह र कार्यक्रम' : 'Groceries, places of worship, community groups, and events'}</h2>
            <label for="place-filter-${html(city.slug)}">${isNepali ? 'वर्ग छान्नुहोस्' : 'Filter by category'}</label>
            <select class="newsletter-input" id="place-filter-${html(city.slug)}" data-place-filter="${html(city.slug)}">
              <option value="all">${isNepali ? 'सबै वर्ग' : 'All categories'}</option>${filters}
            </select>
            <p data-filter-empty="${html(city.slug)}"${entries.length ? ' hidden' : ''}>${isNepali ? 'अहिलेसम्म स्रोतबाट पुष्टि भएको ठाउँ सूचीमा छैन।' : 'No source-verified places are listed yet.'}</p>
          </section>
          ${cards(entries, lang, (place) => cityPlaceCard(place, city, lang))}
          <p>${isNepali ? 'यो समुदायले मिलेर अद्यावधिक गर्ने सूची हो, कुनै व्यवसाय वा संस्थाको समर्थन होइन। ठाउँहरू परिवर्तन हुन वा बन्द हुन सक्छन्।' : 'This is a community-maintained list, not an endorsement of any business or organisation. Places may change or close.'}</p>
          ${reviewPanel(lang, citySources)}
          ${disclaimer(lang)}
          <section class="card">
            <h2>${isNepali ? 'ठाउँ सुझाउनुहोस्' : 'Suggest a place'}</h2>
            <p>${isNepali ? 'सुझावहरू समीक्षा भएपछि मात्र प्रकाशित हुन्छन्।' : 'Suggestions are reviewed before they can be published.'}</p>
            <form name="suggest-place" method="POST" data-netlify="true" netlify-honeypot="bot-field">
              <input type="hidden" name="form-name" value="suggest-place">
              <div class="form-honeypot" aria-hidden="true"><label>Leave this field empty<input name="bot-field" tabindex="-1" autocomplete="off"></label></div>
              <label>${isNepali ? 'सहर' : 'City'}<select class="newsletter-input" name="city" required>${cities.map((item) => `<option value="${html(item.slug)}"${item.slug === city.slug ? ' selected' : ''}>${html(isNepali ? item.nameNe : item.name)}</option>`).join('')}</select></label>
              <label>${isNepali ? 'वर्ग' : 'Category'}<select class="newsletter-input" name="category" required>${Object.keys(categories[lang]).map((key) => `<option value="${key}">${categories[lang][key]}</option>`).join('')}</select></label>
              <label>${isNepali ? 'ठाउँको नाम' : 'Place name'}<input class="newsletter-input" name="name" maxlength="120" required></label>
              <label>${isNepali ? 'ठेगाना (थाहा भएमा)' : 'Address (if known)'}<input class="newsletter-input" name="address" maxlength="200"></label>
              <label>${isNepali ? 'सार्वजनिक स्रोत वा वेबसाइट' : 'Public source or website'}<input class="newsletter-input" type="url" name="sourceUrl" maxlength="500" required></label>
              <label>${isNepali ? 'थप टिप्पणी' : 'Additional notes'}<textarea class="newsletter-input" name="notes" maxlength="500"></textarea></label>
              <button class="btn btn-primary" type="submit">${isNepali ? 'सुझाव पठाउनुहोस्' : 'Send suggestion'}</button>
            </form>
          </section>
        </article>
      </section>`;
      const itemList = entries.length ? {
        '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: entries.map((entry, i) => ({ '@type': 'ListItem', position: i + 1, name: entry.name, url: entry.website || entry.sourceUrl }))
      } : null;
      writePage(`${isNepali ? 'ne/' : ''}cities/${city.slug}/index.html`, {
        path: `${isNepali ? '/ne' : ''}/cities/${city.slug}/`, lang, slug: city.slug,
        title: isNepali ? `${city.nameNe} सहर गाइड` : `${city.name} city guide`,
        description: isNepali ? `${city.nameNe} का आधिकारिक सेवा र समुदायले सुझाएका ठाउँहरू।` : `Transport, official services, and verified community place listings for ${city.name}.`,
        body: sections, ogType: 'article',
        schema: itemList || { '@context': 'https://schema.org', '@type': 'Article', headline: `${city.name} city guide`, dateModified: reviewed, author: { '@type': 'Organization', name: 'Sathi Romania' } }
      });
    });
  });
}

function videosPages(videos) {
  videos.forEach((video, index) => {
    const required = ['youtubeId', 'titleEn', 'titleNe', 'summaryEn', 'summaryNe', 'transcriptNe', 'relatedGuide', 'publishedDate'];
    const missing = required.filter((field) => !String(video[field] || '').trim());
    if (missing.length) throw new Error(`Video ${index + 1} is missing: ${missing.join(', ')}.`);
    if (!/^[A-Za-z0-9_-]{11}$/.test(video.youtubeId)) throw new Error(`Invalid YouTube ID for video ${video.slug || video.titleEn}.`);
    if (!/^\/(?:ne\/)?guides\/[A-Za-z0-9-]+\/?$/.test(video.relatedGuide)) throw new Error(`Video ${video.slug || video.titleEn} must link to an internal written guide.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(video.publishedDate)) throw new Error(`Video ${video.slug || video.titleEn} needs publishedDate in YYYY-MM-DD format.`);
  });
  ['en', 'ne'].forEach((lang) => {
    const isNepali = lang === 'ne';
    const list = videos.map((video) => {
      const slug = video.slug || video.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return `<article class="guide-card"><span class="guide-card-tag">${isNepali ? 'भिडियो' : 'Video'}</span><h2 class="guide-card-title"><a href="${isNepali ? '/ne' : ''}/videos/${html(slug)}/">${html(isNepali ? video.titleNe : video.titleEn)}</a></h2><p class="guide-card-desc">${html(isNepali ? video.summaryNe : video.summaryEn)}</p><div class="guide-card-meta">${html(video.publishedDate || '')}</div></article>`;
    }).join('');
    const body = `<section class="container">
      <header class="section-header section-header--display"><h1 class="section-title section-title--display">${isNepali ? 'नेपाली भिडियो' : 'Short Nepali video explainers'}</h1><p class="section-sub">${isNepali ? 'रोमानियामा बस्ने र काम गर्ने विषयका छोटा व्याख्या।' : 'Short explainers for living and working in Romania.'}</p></header>
      ${videos.length ? `<div class="guides-grid">${list}</div>` : `<div class="card"><h2>${isNepali ? 'भिडियो चाँडै आउँदैछन्' : 'Videos coming soon'}</h2><p>${isNepali ? 'पुष्टि गरिएका भिडियो तयार भएपछि यहाँ राखिनेछन्।' : 'Verified videos will appear here when they are ready.'}</p></div>`}
      ${reviewPanel(lang, [{ label: isNepali ? 'साथी रोमानिया गाइडहरू' : 'Sathi Romania written guides', url: isNepali ? '/ne/blog/' : '/blog/', date: reviewed }])}
      ${disclaimer(lang)}
    </section>`;
    writePage(`${isNepali ? 'ne/' : ''}videos/index.html`, {
      path: `${isNepali ? '/ne' : ''}/videos/`, lang, slug: 'videos',
      title: isNepali ? 'नेपाली भिडियो' : 'Nepali video explainers',
      description: isNepali ? 'रोमानियामा काम र जीवनबारे नेपालीमा छोटा भिडियो।' : 'Short Nepali-language explainers for Nepalese workers in Romania.',
      body
    });

    videos.forEach((video) => {
      const slug = video.slug || video.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!/^[A-Za-z0-9_-]{11}$/.test(video.youtubeId || '')) throw new Error(`Invalid YouTube ID for video ${slug}.`);
      const title = isNepali ? video.titleNe : video.titleEn;
      const summary = isNepali ? video.summaryNe : video.summaryEn;
      const sources = [{ label: isNepali ? 'सम्बन्धित लेखिएको गाइड' : 'Related written guide', url: video.relatedGuide || '/blog/', date: video.publishedDate || reviewed }];
      const bodyVideo = `<section class="container">
        <p><a href="${isNepali ? '/ne/videos/' : '/videos/'}">← ${isNepali ? 'सबै भिडियो' : 'All videos'}</a></p>
        <article class="guide-content">
          <header class="section-header section-header--display"><h1 class="section-title section-title--display">${html(title)}</h1><p class="section-sub">${html(summary)}</p></header>
          <figure class="video-facade" data-video-id="${html(video.youtubeId)}" data-video-title="${html(title)}">
            <img src="https://i.ytimg.com/vi/${encodeURIComponent(video.youtubeId)}/hqdefault.jpg" alt="${html(isNepali ? `${title} भिडियोको थम्बनेल` : `Thumbnail for ${title}`)}" loading="lazy" width="480" height="360">
            <button type="button" class="btn btn-primary" aria-label="${html(isNepali ? 'भिडियो चलाउनुहोस्' : 'Play video')}">${isNepali ? '▶ भिडियो चलाउनुहोस्' : '▶ Play video'}</button>
          </figure>
          <section class="card"><h2>${isNepali ? 'भिडियोको सारांश' : 'Video summary'}</h2><p>${html(summary)}</p></section>
          <section class="card"><h2>${isNepali ? 'नेपाली ट्रान्सक्रिप्ट' : 'Nepali transcript'}</h2><p lang="ne">${html(video.transcriptNe || '')}</p></section>
          <p>${link(video.relatedGuide || '/blog/', isNepali ? 'सम्बन्धित लिखित गाइड हेर्नुहोस्' : 'Read the related written guide')}</p>
          ${reviewPanel(lang, sources)}
          ${disclaimer(lang)}
        </article>
      </section>`;
      const schema = {
        '@context': 'https://schema.org', '@type': 'VideoObject', name: title,
        description: summary, thumbnailUrl: `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`,
        uploadDate: video.publishedDate, embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
        transcript: video.transcriptNe
      };
      writePage(`${isNepali ? 'ne/' : ''}videos/${slug}/index.html`, {
        path: `${isNepali ? '/ne' : ''}/videos/${slug}/`, lang, slug,
        title, description: summary, body: bodyVideo, schema, ogType: 'article'
      });
    });
  });
  injectWatchBlocks(videos);
}

function injectWatchBlocks(videos) {
  const grouped = new Map();
  videos.forEach((video) => {
    const guideSlug = video.relatedGuide.match(/\/guides\/([A-Za-z0-9-]+)\/?$/);
    if (!guideSlug) return;
    const slug = video.slug || video.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!grouped.has(guideSlug[1])) grouped.set(guideSlug[1], []);
    grouped.get(guideSlug[1]).push({ video, slug });
  });
  const existingGuides = [
    'banking-and-sim-cards', 'first-week-in-romania-checklist', 'health-insurance-and-doctors',
    'housing-and-renting-room', 'taxes-contract-payslip-basics', 'useful-romanian-phrases-work',
    'work-and-residence-permit-renewals'
  ];
  existingGuides.forEach((guideSlug) => {
    ['en', 'ne'].forEach((lang) => {
      const isNepali = lang === 'ne';
      const matches = grouped.get(guideSlug) || [];
      const marker = `<!-- CONTENT:watch-${guideSlug}:start -->`;
      const endMarker = `<!-- CONTENT:watch-${guideSlug}:end -->`;
      const block = matches.map(({ video, slug }) => `<section class="card">
        <h2>${isNepali ? 'नेपालीमा हेर्नुहोस्' : 'Watch in Nepali'}</h2>
        <p>${html(isNepali ? video.summaryNe : video.summaryEn)}</p>
        <p><a class="btn btn-secondary" href="${isNepali ? '/ne' : ''}/videos/${html(slug)}/">${isNepali ? 'भिडियो हेर्नुहोस्' : 'Watch video'}</a></p>
      </section>`).join('');
      const file = path.join(root, `${isNepali ? 'ne/' : ''}guides/${guideSlug}/index.html`);
      if (!fs.existsSync(file)) return;
      const source = fs.readFileSync(file, 'utf8');
      const marked = new RegExp(`${marker}[\\s\\S]*?${endMarker}`);
      let updated = source;
      if (matches.length) {
        const content = `${marker}\n${block}\n${endMarker}`;
        updated = marked.test(source) ? source.replace(marked, content) : source.replace('</main>', `${content}\n</main>`);
      } else {
        updated = source.replace(marked, '');
      }
      if (updated !== source) fs.writeFileSync(file, updated, 'utf8');
    });
  });
}

function weeklyJobsHtml(jobs, lang) {
  const isNepali = lang === 'ne';
  const today = new Date().toISOString().slice(0, 10);
  const current = jobs.filter((job) => ['active', 'verified'].includes(String(job.status || '').toLowerCase()) && (!job.expiryDate || job.expiryDate >= today));
  const cardsHtml = current.map((job) => {
    const schemaFieldsPresent = job.title && job.employer && job.postedDate && job.expiryDate && job.city &&
      Number.isFinite(Number(job.grossSalaryRon)) && job.contractType && href(job.sourceUrl);
    if (schemaFieldsPresent) {
      const schema = {
        '@context': 'https://schema.org', '@type': 'JobPosting', title: job.title,
        datePosted: job.postedDate, validThrough: `${job.expiryDate}T23:59`,
        description: `${job.title} — ${job.sector || ''}. Verify all terms with the employer before applying.`,
        hiringOrganization: { '@type': 'Organization', name: job.employer },
        jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.city, addressCountry: 'RO' } },
        employmentType: job.contractType,
        baseSalary: { '@type': 'MonetaryAmount', currency: 'RON', value: { '@type': 'QuantitativeValue', value: Number(job.grossSalaryRon), unitText: 'MONTH' } },
        url: href(job.sourceUrl)
      };
      job.__schema = schema;
    }
    return `<article class="guide-card" data-job-card data-expiry-date="${html(job.expiryDate || '')}">
      <span class="guide-card-tag">${isNepali ? 'पुष्टि गरिएको विज्ञापन' : 'Verified listing'}</span>
      <h3 class="guide-card-title">${html(job.title)}</h3>
      <p class="guide-card-desc">${html(job.employer)} · ${html(job.city)} · ${html(job.sector)}</p>
      <ul><li>${isNepali ? 'कुल मासिक तलब:' : 'Gross monthly salary:'} ${html(job.grossSalaryRon)} RON</li><li>${isNepali ? 'सम्झौता:' : 'Contract:'} ${html(job.contractType)}</li><li>${isNepali ? 'प्रकाशित:' : 'Posted:'} ${html(job.postedDate)}</li><li>${isNepali ? 'म्याद:' : 'Expires:'} ${html(job.expiryDate)}</li></ul>
      <p>${link(job.sourceUrl, isNepali ? 'मूल विज्ञापन खोल्नुहोस्' : 'Open original listing', true)}</p>
      ${job.__schema ? `<script type="application/ld+json">${jsonLd(job.__schema)}</script>` : ''}
    </article>`;
  }).join('');
  const sources = [
    { label: 'BestJobs', url: 'https://www.bestjobs.eu/', date: reviewed },
    { label: 'EURES', url: 'https://eures.europa.eu/index_en', date: reviewed }
  ];
  const portals = [
    { label: 'eJobs', url: 'https://www.ejobs.ro/' },
    ...sources
  ];
  return `<!-- CONTENT:jobs:start -->
  <section class="container" id="jobs-of-the-week" data-job-list>
    <header class="section-header"><h2 class="section-title">${isNepali ? 'यस हप्ताका रोजगारी' : 'Jobs of the week'}</h2></header>
    <div class="guides-grid">${cardsHtml}</div>
    <p data-no-current-jobs${current.length ? ' hidden' : ''}>${isNepali ? 'यस हप्ता पुष्टि भएका रोजगारी छैनन्।' : 'No verified jobs this week.'}</p>
    ${!current.length ? `<p>${isNepali ? 'रोजगारी खोज्ने ठाउँ:' : 'Search established job portals:'} ${portals.map((item) => link(item.url, item.label, true)).join(' · ')}</p>` : ''}
    <p><a href="${isNepali ? '/ne/job-posting-policy/' : '/job-posting-policy/'}">${isNepali ? 'हाम्रो रोजगार विज्ञापन नीति' : 'Our job posting policy'}</a></p>
    <p><a href="${isNepali ? '/ne/community/#community-share-form' : '/community/#community-share-form'}">${isNepali ? 'शंकास्पद विज्ञापन रिपोर्ट गर्नुहोस्' : 'Report a suspicious listing'}</a></p>
    <p class="table-note">${isNepali ? 'हामी कामदारबाट शुल्क वा कमिसन लिँदैनौँ, कामदारबाट शुल्क लिने एजेन्सीका सशुल्क विज्ञापन स्वीकार गर्दैनौँ, र हरेक विज्ञापनलाई मूल स्रोतमा जोड्छौँ।' : 'We never charge workers or take commissions from workers, never accept paid listings from agencies that charge workers, and link every listing to its original source.'}</p>
    ${reviewPanel(lang, sources)}
  </section>
  <!-- CONTENT:jobs:end -->`;
}

function emergencyPages() {
  ['en', 'ne'].forEach((lang) => {
    const isNepali = lang === 'ne';
    const body = `<section class="container emergency-page">
      <h1 class="hero-title">${isNepali ? 'रोमानियाका आपत्कालीन सम्पर्कहरू' : 'Emergency contacts in Romania'}</h1>
      <p class="hero-subtitle">${isNepali
        ? 'रोमानियामा तुरुन्तै आपत्कालीन अवस्था भए 112 मा फोन गर्नुहोस्। युरोपेली संघमा यो नम्बर निःशुल्क छ।'
        : 'For an immediate emergency in Romania, call 112. This number is free across the European Union.'}</p>
      <ul class="emergency-list">
        <li class="card emergency-contact">
          <h2>${isNepali ? 'आपत्कालीन नम्बर' : 'Emergency number'}</h2>
          <a class="emergency-number" href="tel:112">112</a>
          <p>${isNepali ? 'प्रहरी, एम्बुलेन्स वा दमकल सेवाका लागि।' : 'For police, ambulance, or fire services.'}</p>
        </li>
        <li class="card emergency-contact">
          <h2>${isNepali ? 'वैदेशिक रोजगार विभाग (DOFE) हेल्पलाइन' : 'DOFE Helpline (Department of Foreign Employment)'}</h2>
          <a class="emergency-number" href="tel:1145">1145</a>
          <p>${isNepali ? 'वैदेशिक रोजगारसम्बन्धी ठगी वा उजुरीका लागि (नेपालभित्र)। बाहिरबाट सम्पर्क गर्न आधिकारिक वेबसाइट हेर्नुहोस्।' : 'Toll-free helpline inside Nepal for foreign employment fraud or complaints. Verify current international contacts on the official website.'}</p>
          <p>${link('https://dofe.gov.np/our-team-detail/129/', isNepali ? 'वैदेशिक रोजगार विभागको सम्पर्क पृष्ठ' : 'Department of Foreign Employment contact page', true)}</p>
        </li>
        <li class="card emergency-contact">
          <h2>${isNepali ? 'नेपाल प्रहरी केन्द्रीय अनुसन्धान ब्युरो (CIB)' : 'Nepal Police Central Investigation Bureau (CIB)'}</h2>
          <a class="emergency-number" href="tel:+97714411550">01-4411550</a>
          <p>${isNepali ? 'ठगी वा मानव बेचबिखनसम्बन्धी उजुरीका लागि। हालको जानकारी र सम्पर्क विकल्पका लागि ब्युरोको आधिकारिक वेबसाइट हेर्नुहोस्।' : 'For reporting recruitment fraud or trafficking. Check the bureau’s official website for current contact options.'}</p>
          <p>${link('https://cib.nepalpolice.gov.np/', isNepali ? 'नेपाल प्रहरी CIB वेबसाइट' : 'Nepal Police CIB website', true)}</p>
        </li>
      </ul>
      ${reviewPanel(lang, [
        { label: isNepali ? 'युरोपेली संघ: आपत्कालीन नम्बर 112' : 'European Union: 112 emergency number', url: 'https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm', date: reviewed },
        { label: isNepali ? 'वैदेशिक रोजगार विभाग' : 'Department of Foreign Employment', url: 'https://dofe.gov.np/our-team-detail/129/', date: reviewed },
        { label: isNepali ? 'नेपाल प्रहरी केन्द्रीय अनुसन्धान ब्युरो' : 'Nepal Police Central Investigation Bureau', url: 'https://cib.nepalpolice.gov.np/', date: reviewed }
      ])}
      ${disclaimer(lang)}
    </section>`;
    writePage(`${isNepali ? 'ne/' : ''}emergency/index.html`, {
      path: `${isNepali ? '/ne' : ''}/emergency/`, lang, slug: 'emergency',
      title: isNepali ? 'आपत्कालीन सम्पर्क' : 'Emergency contacts',
      description: isNepali ? 'रोमानियामा रहेका नेपाली कामदारका लागि आपत्कालीन नम्बर र आधिकारिक सम्पर्क।' : 'Emergency number and official contacts for Nepalese workers in Romania.',
      body, ogType: 'article'
    });
  });
}

function patchExisting(file, marker, block, pattern) {
  const target = path.join(root, file);
  const source = fs.readFileSync(target, 'utf8');
  const marked = new RegExp(`<!-- ${marker}:start -->[\\s\\S]*?<!-- ${marker}:end -->`);
  const updated = marked.test(source)
    ? source.replace(marked, block)
    : source.replace(pattern, (match) => `${block}\n${match}`);
  if (updated === source && !marked.test(source)) throw new Error(`Could not insert ${marker} into ${file}.`);
  fs.writeFileSync(target, updated, 'utf8');
}

function jobsPages(jobs) {
  const en = weeklyJobsHtml(jobs, 'en');
  const ne = weeklyJobsHtml(jobs, 'ne');
  patchExisting('jobs/index.html', 'CONTENT:jobs', en, /<\/main>/);
  patchExisting('ne/jobs/index.html', 'CONTENT:jobs', ne, /<\/main>/);
  ['jobs/index.html', 'ne/jobs/index.html'].forEach((file) => {
    const target = path.join(root, file);
    const source = fs.readFileSync(target, 'utf8');
    const updated = source.replace(/<main id="main-content"(?![^>]*data-pagefind-body)/, '<main id="main-content" data-pagefind-body');
    if (updated !== source) fs.writeFileSync(target, updated, 'utf8');
  });
}

function policyPages() {
  ['en', 'ne'].forEach((lang) => {
    const isNepali = lang === 'ne';
    const body = `<section class="container">
      <header class="section-header section-header--display"><h1 class="section-title section-title--display">${isNepali ? 'रोजगार विज्ञापन नीति' : 'Our job posting policy'}</h1></header>
      <article class="guide-content">
        <p>${isNepali ? 'हामी कामदारको सुरक्षा र सही जानकारीलाई प्राथमिकता दिन्छौँ।' : 'We put worker safety and accurate information first.'}</p>
        <ul>
          <li>${isNepali ? 'हामी कामदारबाट शुल्क लिँदैनौँ।' : 'We never charge workers.'}</li>
          <li>${isNepali ? 'हामी कामदारबाट कमिसन लिँदैनौँ।' : 'We never take commissions from workers.'}</li>
          <li>${isNepali ? 'कामदारलाई शुल्क तिर्न लगाउने एजेन्सीका सशुल्क विज्ञापन स्वीकार गर्दैनौँ।' : 'We never accept paid listings from agencies that charge workers.'}</li>
          <li>${isNepali ? 'हरेक विज्ञापन यसको मूल रोजगारदाता वा रोजगार पोर्टलमा जान्छ।' : 'Every listing links to its original employer or job portal.'}</li>
          <li>${isNepali ? 'प्रत्येक विज्ञापन प्रकाशित हुनुअघि मानिसले जाँच्नुपर्छ। सुझाव आफैँ प्रकाशित हुँदैन।' : 'A person must review every listing before publication. Submissions are never published automatically.'}</li>
        </ul>
        <p>${isNepali ? 'शंकास्पद विज्ञापन भेटेमा समुदाय सम्पर्क फारामबाट जानकारी दिनुहोस्। व्यक्तिगत वा संवेदनशील कागजात नपठाउनुहोस्।' : 'Report a suspicious listing through the community contact form. Do not send personal or sensitive documents.'}</p>
        <p><a href="${isNepali ? '/ne/community/#community-share-form' : '/community/#community-share-form'}">${isNepali ? 'शंकास्पद विज्ञापन रिपोर्ट गर्नुहोस्' : 'Report a suspicious listing'}</a></p>
        ${reviewPanel(lang, [{ label: isNepali ? 'साथी रोमानिया रोजगारी सूची' : 'Sathi Romania job listings', url: isNepali ? '/ne/jobs/' : '/jobs/', date: reviewed }])}
        ${disclaimer(lang)}
      </article>
    </section>`;
    writePage(`${isNepali ? 'ne/' : ''}job-posting-policy/index.html`, {
      path: `${isNepali ? '/ne' : ''}/job-posting-policy/`, lang, slug: 'job-posting-policy',
      title: isNepali ? 'रोजगार विज्ञापन नीति' : 'Job posting policy',
      description: isNepali ? 'साथी रोमानियाको कामदार-केन्द्रित रोजगार विज्ञापन नीति।' : 'How Sathi Romania verifies and publishes job listings.',
      body
    });
  });
}

function glossaryPages(terms) {
  ['en', 'ne'].forEach((lang) => {
    const isNepali = lang === 'ne';
    const rows = terms.map((term, i) => `<article class="guide-card" id="term-${i + 1}">
      <span class="guide-card-tag">${html(term.romanian)}</span>
      <h2 class="guide-card-title">${html(term.english)} · ${html(term.nepali)}</h2>
      <p class="guide-card-desc">${html(isNepali ? term.explanationNe : term.explanationEn)}</p>
    </article>`).join('');
    const body = `<section class="container">
      <header class="section-header section-header--display"><h1 class="section-title section-title--display">${isNepali ? 'रोजगार शब्दावली' : 'Employment glossary'}</h1><p class="section-sub">${isNepali ? 'तलब पर्ची र रोजगार सम्झौतामा देखिने रोमानियाली शब्दहरू।' : 'Romanian words workers may see on payslips and employment contracts.'}</p></header>
      <div class="guides-grid">${rows}</div>
      ${reviewPanel(lang, [{ label: isNepali ? 'आधिकारिक अध्यागमन निकाय IGI' : 'Official immigration authority IGI', url: 'https://igi.mai.gov.ro/', date: reviewed }, { label: 'Romanian Labour Inspectorate', url: 'https://www.inspectiamuncii.ro/', date: reviewed }])}
      ${disclaimer(lang)}
    </section>`;
    writePage(`${isNepali ? 'ne/' : ''}glossary/index.html`, {
      path: `${isNepali ? '/ne' : ''}/glossary/`, lang, slug: 'glossary',
      title: isNepali ? 'रोजगार शब्दावली' : 'Romanian employment glossary',
      description: isNepali ? 'रोमानियाली तलब पर्ची र सम्झौताका शब्दहरूको सरल अर्थ।' : 'Plain-language English and Nepali meanings for Romanian payslip and contract terms.',
      body
    });
  });
}

function templateHub() {
  ['en', 'ne'].forEach((lang) => {
    const isNepali = lang === 'ne';
    const titles = isNepali
      ? [['/ne/templates/payslip/', 'तलब पर्ची कसरी पढ्ने', 'अभ्यासका लागि काल्पनिक नमुना र जाँचसूची।'], ['/ne/templates/employment-contract/', 'रोजगार सम्झौता कसरी पढ्ने', 'हस्ताक्षर गर्नुअघि जाँच्नुपर्ने मुख्य विवरण।'], ['/ne/glossary/', 'रोजगार शब्दावली', 'तलब पर्ची र सम्झौताका रोमानियाली शब्दहरू।']]
      : [['/templates/payslip/', 'How to read a payslip', 'A fictional sample and a practical review checklist.'], ['/templates/employment-contract/', 'How to read an employment contract', 'The main terms to check before you sign.'], ['/glossary/', 'Employment glossary', 'Romanian terms found on payslips and contracts.']];
    const cardsHtml = titles.map((entry) => `<article class="guide-card"><span class="guide-card-tag">${isNepali ? 'गाइड' : 'Guide'}</span><h2 class="guide-card-title"><a href="${entry[0]}">${entry[1]}</a></h2><p class="guide-card-desc">${entry[2]}</p></article>`).join('');
    const body = `<section class="container"><header class="section-header section-header--display"><h1 class="section-title section-title--display">${isNepali ? 'सम्झौता र तलब पर्ची' : 'Contract and payslip guides'}</h1><p class="section-sub">${isNepali ? 'सामान्य जानकारी मात्र। उदाहरणहरू काल्पनिक हुन्।' : 'General information only. Samples are fictional.'}</p></header><div class="guides-grid">${cardsHtml}</div>${reviewPanel(lang, [{ label: 'Romanian Labour Inspectorate', url: 'https://www.inspectiamuncii.ro/', date: reviewed }])}${disclaimer(lang)}</section>`;
    writePage(`${isNepali ? 'ne/' : ''}templates/index.html`, {
      path: `${isNepali ? '/ne' : ''}/templates/`, lang, slug: 'templates',
      title: isNepali ? 'सम्झौता र तलब पर्ची गाइड' : 'Contract and payslip guides',
      description: isNepali ? 'रोमानियाली रोजगार सम्झौता र तलब पर्ची बुझ्न सहयोगी गाइड।' : 'Understand Romanian employment contracts and payslips with fictional samples.',
      body
    });
  });
}

function payslipPage(lang, terms) {
  const isNepali = lang === 'ne';
  const labels = isNepali
    ? [
      ['Salariu brut', 'कुल तलब', 'कटौतीअघिको तलब। नमुनामा कुनै वास्तविक रकम देखाइएको छैन।'],
      ['CAS', 'CAS पेन्सन योगदान', 'तलब पर्चीमा देखिने पेन्सन योगदान; लागू हिसाब जाँच्नुहोस्।'],
      ['CASS', 'CASS स्वास्थ्य योगदान', 'तलब पर्चीमा देखिने स्वास्थ्य बीमा योगदान।'],
      ['Impozit pe venit', 'आयकर', 'लागू भएमा तलबबाट काटिने आयकर।'],
      ['Deducere personală', 'व्यक्तिगत कर छुट', 'कर लाग्ने रकममा असर पार्न सक्ने छुट।'],
      ['Ore suplimentare', 'ओभरटाइम', 'रेकर्ड गरिएको अतिरिक्त कामको समय र भुक्तानी जाँच्नुहोस्।'],
      ['Tichete de masă', 'खानाका भौचर', 'दिइएको भए रकम र व्यवहार रोजगारदातासँग पुष्टि गर्नुहोस्।'],
      ['Reținere cazare', 'आवास कटौती', 'आवासका लागि कुनै कटौती छ भने लिखित आधार र रकम माग्नुहोस्।'],
      ['Salariu net', 'हातमा आउने तलब', 'सबै देखाइएका कटौतीपछि तिर्नुपर्ने रकम।']
    ]
    : [
      ['Salariu brut', 'Gross salary', 'Salary before deductions. This sample has no real monetary amounts.'],
      ['CAS', 'CAS pension contribution', 'A pension contribution shown on the payslip; verify the applicable calculation.'],
      ['CASS', 'CASS health contribution', 'A health insurance contribution shown on the payslip.'],
      ['Impozit pe venit', 'Income tax', 'Income tax withheld from salary where applicable.'],
      ['Deducere personală', 'Personal deduction', 'A deduction that may affect the taxable amount.'],
      ['Ore suplimentare', 'Overtime', 'Check recorded additional hours and how they were compensated.'],
      ['Tichete de masă', 'Meal vouchers', 'If offered, confirm the amount and treatment with the employer.'],
      ['Reținere cazare', 'Accommodation deduction', 'Ask for the written basis and amount of any accommodation deduction.'],
      ['Salariu net', 'Net salary', 'The amount payable after the deductions shown.']
    ];
  const rows = labels.map((entry, i) => `<article class="card">
    <h3>${i + 1}. ${html(entry[0])} <span>(${html(entry[1])})</span></h3>
    <p><strong>${isNepali ? 'नमुना रकम:' : 'Sample amount:'}</strong> —</p>
    <p>${html(entry[2])}</p>
  </article>`).join('');
  const checklist = isNepali
    ? ['तलब पर्चीको अवधि र आफ्नो कामको घण्टा मिलाउनुहोस्।', 'कुल तलबलाई सम्झौतामा भएको रकमसँग तुलना गर्नुहोस्।', 'CAS, CASS, आयकर र व्यक्तिगत छुटका विवरण सोध्नुहोस्।', 'ओभरटाइम र भौचरको रेकर्ड जाँच्नुहोस्।', 'आवास कटौती भए लिखित आधार माग्नुहोस्।', 'शुद्ध तलब बैंकमा आएको रकमसँग मिलाउनुहोस्।']
    : ['Match the payslip period with your recorded work hours.', 'Compare gross salary with the amount in your contract.', 'Ask how CAS, CASS, income tax, and any personal deduction were calculated.', 'Check overtime and meal-voucher records.', 'Request the written basis for any accommodation deduction.', 'Compare net salary with the amount paid to your account.'];
  const sources = [
    { label: isNepali ? 'तलब र करको साइट गाइड' : 'Sathi Romania tax and payslip guide', url: isNepali ? '/ne/guides/taxes-contract-payslip-basics/' : '/guides/taxes-contract-payslip-basics/', date: reviewed },
    { label: 'Romanian Labour Inspectorate', url: 'https://www.inspectiamuncii.ro/', date: reviewed },
    { label: 'Government Decision 146/2026 (salary source cited on the existing jobs page)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/308231', date: '2026-12-01' },
    { label: 'OUG 156/2024 (construction salary source cited on the existing jobs page)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/293109', date: '2026-12-01' }
  ];
  const body = `<section class="container">
    <p><a href="${isNepali ? '/ne/templates/' : '/templates/'}">← ${isNepali ? 'सबै गाइड' : 'All guides'}</a></p>
    <header class="section-header section-header--display"><h1 class="section-title section-title--display">${isNepali ? 'तलब पर्ची कसरी पढ्ने' : 'How to read a payslip'}</h1></header>
    <article class="guide-content">
      <p class="card"><strong>SAMPLE - fictional data, not a real person or company</strong><br>${isNepali ? 'यो उदाहरणमा कुनै वास्तविक वा अनुमानित तलब रकम छैन। रकम र व्यक्तिगत कर हिसाब नबनाई राखिएको छ।' : 'This sample contains no real or estimated salary amounts. Values are left blank rather than inventing a payroll calculation.'}</p>
      <div class="guides-grid">${rows}</div>
      <p>${isNepali ? 'शब्दको अर्थ:' : 'Glossary:'} ${terms.map((term, i) => `<a href="${isNepali ? '/ne' : ''}/glossary/#term-${i + 1}">${html(term.romanian)}</a>`).join(' · ')}</p>
      <section class="card"><h2>${isNepali ? 'तलब पर्ची जाँचसूची' : 'Check your payslip'}</h2><ul>${checklist.map((line) => `<li>${html(line)}</li>`).join('')}</ul></section>
      <section class="card"><h2>${isNepali ? 'कटौती गलत देखिएमा' : 'If a deduction looks wrong'}</h2><ol>${(isNepali
        ? ['पर्ची, सम्झौता, कामको समय र भुक्तानीको प्रतिलिपि सुरक्षित राख्नुहोस्।', 'कुन रकम किन काटियो भनेर payroll वा रोजगारदातासँग लिखित रूपमा सोध्नुहोस्।', 'जवाफ अस्पष्ट भए श्रम निरीक्षक वा योग्य सल्लाहकारसँग आधिकारिक मार्गदर्शन लिनुहोस्।']
        : ['Keep a copy of the payslip, contract, work-time records, and payment proof.', 'Ask payroll or the employer in writing what each deduction is for.', 'If the answer is unclear, seek official guidance from the labour inspectorate or a qualified adviser.']).map((line) => `<li>${html(line)}</li>`).join('')}</ol></section>
      ${reviewPanel(lang, sources)}
      ${disclaimer(lang)}
    </article>
  </section>`;
  writePage(`${isNepali ? 'ne/' : ''}templates/payslip/index.html`, {
    path: `${isNepali ? '/ne' : ''}/templates/payslip/`, lang, slug: 'payslip',
    title: isNepali ? 'तलब पर्ची कसरी पढ्ने' : 'How to read a Romanian payslip',
    description: isNepali ? 'काल्पनिक नमुना र तलब पर्ची जाँचसूची।' : 'A fictional payslip sample and checklist for Romanian workers.',
    body, ogType: 'article', print: true,
    schema: { '@context': 'https://schema.org', '@type': 'Article', headline: isNepali ? 'तलब पर्ची कसरी पढ्ने' : 'How to read a payslip', dateModified: reviewed, author: { '@type': 'Organization', name: 'Sathi Romania' } }
  });
}

function contractPage(lang, terms) {
  const isNepali = lang === 'ne';
  const clauses = isNepali
    ? [
      ['पक्षहरू', 'कामदार र रोजगारदाताको नाम तथा पहिचान विवरण मिलाउनुहोस्।'],
      ['कामको पद', 'कामको पद र जिम्मेवारी प्रस्तावसँग मिल्छ कि हेर्नुहोस्।'],
      ['काम गर्ने ठाउँ', 'काम गर्ने ठाउँ र परिवर्तन हुने अवस्था स्पष्ट छन् कि जाँच्नुहोस्।'],
      ['अवधि', 'सम्झौता निश्चित अवधिको हो वा अनिश्चित अवधिको हो भनेर बुझ्नुहोस्।'],
      ['काम गर्ने समय', 'समयतालिका, सिफ्ट र विश्रामको व्यवस्था पढ्नुहोस्।'],
      ['तलब', 'कुल तलब, भुक्तानीको समय र थप सुविधाको विवरण जाँच्नुहोस्।'],
      ['ओभरटाइम', 'अतिरिक्त समय कसरी रेकर्ड तथा भुक्तानी हुन्छ भनेर सोध्नुहोस्।'],
      ['बिदा', 'बिदासम्बन्धी सम्झौताका विवरण र हालको नियम पुष्टि गर्नुहोस्।'],
      ['परीक्षण अवधि', 'परीक्षण अवधिको उल्लेख छ भने त्यसको सर्त बुझ्नुहोस्।'],
      ['पूर्वसूचना', 'रोजगार अन्त्य गर्दा लागू हुने सूचना सर्तहरू जाँच्नुहोस्।'],
      ['आवास', 'आवास दिइने वा रकम काटिने भए स्पष्ट लिखित विवरण माग्नुहोस्।'],
      ['समाप्ति', 'सम्झौता अन्त्य हुने सर्तहरू ध्यानपूर्वक पढ्नुहोस्।']
    ]
    : [
      ['Parties', 'Check the worker and employer names and identification details.'],
      ['Job title', 'Confirm the title and duties match the offer.'],
      ['Workplace', 'Check the work location and when it may change.'],
      ['Duration', 'Understand whether the contract is fixed-term or indefinite.'],
      ['Working hours', 'Read the schedule, shifts, and rest arrangements.'],
      ['Salary', 'Check gross salary, payment timing, and any stated benefits.'],
      ['Overtime', 'Ask how additional hours are recorded and compensated.'],
      ['Leave', 'Check the contract wording and confirm current rules.'],
      ['Probation', 'Understand any stated probation terms.'],
      ['Notice', 'Check notice terms that may apply when employment ends.'],
      ['Accommodation', 'Ask for written details if housing is offered or money is deducted.'],
      ['Termination', 'Read the conditions for ending the agreement carefully.']
    ];
  const sources = [
    { label: isNepali ? 'तलब र सम्झौता गाइड' : 'Sathi Romania contracts and payslips guide', url: isNepali ? '/ne/guides/taxes-contract-payslip-basics/' : '/guides/taxes-contract-payslip-basics/', date: reviewed },
    { label: 'Romanian Labour Inspectorate', url: 'https://www.inspectiamuncii.ro/', date: reviewed },
    { label: 'Inspectoratul General pentru Imigrări (IGI)', url: 'https://igi.mai.gov.ro/', date: reviewed }
  ];
  const checklist = isNepali
    ? ['सम्झौताको सबै पाना र संलग्न कागज पढ्नुहोस्।', 'नबुझेको कुरा सरल भाषामा व्याख्या वा अनुवाद माग्नुहोस्।', 'नाम, पद, काम गर्ने ठाउँ, समय र तलब प्रस्तावसँग मिलाउनुहोस्।', 'खाली ठाउँ भएको वा नमिलेको सम्झौतामा हस्ताक्षर नगर्नुहोस्।', 'हस्ताक्षरित प्रतिलिपि र सबै भुक्तानीको प्रमाण सुरक्षित राख्नुहोस्।', 'आफ्नो बसोबास वा काम अनुमति असर पर्न सक्ने प्रश्न IGI वा योग्य सल्लाहकारसँग पुष्टि गर्नुहोस्।']
    : ['Read every page and attachment.', 'Ask for an explanation or translation of anything you do not understand.', 'Compare names, role, workplace, hours, and pay with the offer.', 'Do not sign a contract with blank or inconsistent terms.', 'Keep a signed copy and proof of every payment.', 'Check questions that may affect work or residence permission with IGI or a qualified adviser.'];
  const body = `<section class="container">
    <p><a href="${isNepali ? '/ne/templates/' : '/templates/'}">← ${isNepali ? 'सबै गाइड' : 'All guides'}</a></p>
    <header class="section-header section-header--display"><h1 class="section-title section-title--display">${isNepali ? 'रोजगार सम्झौता कसरी पढ्ने' : 'How to read an employment contract'}</h1></header>
    <article class="guide-content">
      <p class="card"><strong>SAMPLE - fictional data, not a real person or company</strong><br>${isNepali ? 'यो नमुना व्याख्याका लागि हो; हस्ताक्षर गर्न मिल्ने वास्तविक रोजगार सम्झौता होइन।' : 'This sample is for explanation only; it is not a real employment contract to sign.'}</p>
      <div class="guides-grid">${clauses.map((item, i) => `<article class="card"><h3>${i + 1}. ${html(item[0])}</h3><p><strong>${isNepali ? 'नमुना विवरण:' : 'Sample field:'}</strong> [${isNepali ? 'काल्पनिक विवरण' : 'fictional detail'}]</p><p>${html(item[1])}</p></article>`).join('')}</div>
      <p>${isNepali ? 'शब्दको अर्थ:' : 'Glossary:'} ${terms.map((term, i) => `<a href="${isNepali ? '/ne' : ''}/glossary/#term-${i + 1}">${html(term.romanian)}</a>`).join(' · ')}</p>
      <section class="card"><h2>${isNepali ? 'हस्ताक्षर गर्नुअघि' : 'Before you sign'}</h2><ul>${checklist.map((line) => `<li>${html(line)}</li>`).join('')}</ul></section>
      ${reviewPanel(lang, sources)}
      ${disclaimer(lang)}
    </article>
  </section>`;
  writePage(`${isNepali ? 'ne/' : ''}templates/employment-contract/index.html`, {
    path: `${isNepali ? '/ne' : ''}/templates/employment-contract/`, lang, slug: 'employment-contract',
    title: isNepali ? 'रोजगार सम्झौता बुझ्नुहोस्' : 'How to read an employment contract',
    description: isNepali ? 'रोजगार सम्झौताका मुख्य विषय र हस्ताक्षरअघि जाँचसूची।' : 'Main employment-contract terms and a before-you-sign checklist.',
    body, ogType: 'article', print: true,
    schema: { '@context': 'https://schema.org', '@type': 'Article', headline: isNepali ? 'रोजगार सम्झौता कसरी पढ्ने' : 'How to read an employment contract', dateModified: reviewed, author: { '@type': 'Organization', name: 'Sathi Romania' } }
  });
}

function guidePages(guides) {
  guides.forEach((guide) => {
    ['en', 'ne'].forEach((lang) => {
      const isNepali = lang === 'ne';
      const file = path.join(root, 'content', 'guides', `${guide.slug}.${lang}.md`);
      const markdown = fs.readFileSync(file, 'utf8');
      const bodyHtml = markdownToHtml(markdown);
      const sources = (guide.sources || []).map((source) => ({ label: source.label, url: source.url, date: source.lastChecked || guide.lastReviewed }));
      const title = isNepali ? guide.titleNe : guide.titleEn;
      const description = isNepali ? guide.descriptionNe : guide.descriptionEn;
      const body = `<section class="container"><article class="guide-content"><header class="section-header section-header--display"><h1 class="section-title section-title--display">${html(title)}</h1><p class="section-sub">${html(description)}</p></header>${bodyHtml}${reviewPanel(lang, sources)}${disclaimer(lang)}</article></section>`;
      writePage(`${isNepali ? 'ne/' : ''}guides/${guide.slug}/index.html`, {
        path: `${isNepali ? '/ne' : ''}/guides/${guide.slug}/`, lang, slug: guide.slug,
        title, description, body, ogType: 'article',
        schema: { '@context': 'https://schema.org', '@type': 'Article', headline: title, description, dateModified: guide.lastReviewed, author: { '@type': 'Organization', name: 'Sathi Romania' } }
      });
    });
  });
}

function inlineMarkdown(text) {
  return html(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label, url) => {
      const safe = href(url);
      return safe ? `<a href="${html(safe)}"${/^https?:\/\//i.test(safe) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>` : label;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const output = [];
  let listOpen = false;
  let paragraph = [];
  function closeBlocks() {
    if (paragraph.length) output.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
    paragraph = [];
    if (listOpen) output.push('</ul>');
    listOpen = false;
  }
  lines.forEach((line) => {
    const text = line.trim();
    if (!text) {
      closeBlocks();
      return;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(text);
    const item = /^[-*]\s+(.+)$/.exec(text);
    if (heading) {
      closeBlocks();
      const level = Math.min(heading[1].length + 1, 4);
      output.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
    } else if (item) {
      if (paragraph.length) {
        output.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
        paragraph = [];
      }
      if (!listOpen) {
        output.push('<ul>');
        listOpen = true;
      }
      output.push(`<li>${inlineMarkdown(item[1])}</li>`);
    } else {
      if (listOpen) {
        output.push('</ul>');
        listOpen = false;
      }
      paragraph.push(text);
    }
  });
  closeBlocks();
  return output.join('\n');
}

function blogLinks() {
  ['en', 'ne'].forEach((lang) => {
    const isNepali = lang === 'ne';
    const routes = isNepali
      ? [['/ne/cities/', 'सहर गाइड', 'बुखारेस्ट, क्लुज, ब्राशोभ र कोन्स्तान्त्सा।'], ['/ne/videos/', 'नेपाली भिडियो', 'छोटा नेपाली व्याख्या—भिडियो चाँडै आउँदैछन्।'], ['/ne/jobs/', 'पुष्टि भएका रोजगारी', 'मूल स्रोतमा जाने विज्ञापन मात्र।'], ['/ne/templates/', 'सम्झौता र तलब पर्ची', 'काल्पनिक नमुना र जाँच सूची।'], ['/ne/glossary/', 'रोमानियाली शब्दावली', 'तलब पर्ची, सम्झौता र बसोबासका शब्दहरू।']]
      : [['/cities/', 'City guides', 'Bucharest, Cluj-Napoca, Brașov, and Constanța.'], ['/videos/', 'Nepali videos', 'Short explainers in Nepali—videos coming soon.'], ['/jobs/', 'Verified jobs', 'Listings link to their original source.'], ['/templates/', 'Contracts and payslips', 'Fictional samples and checklists.'], ['/glossary/', 'Romanian glossary', 'Payslip, contract, and permit terms explained.']];
    const block = `<!-- CONTENT:blog-links:start -->
  <section class="container">
    <header class="section-header"><h2 class="section-title">${isNepali ? 'थप उपयोगी स्रोतहरू' : 'More practical resources'}</h2></header>
    <div class="guides-grid">${routes.map((item) => `<article class="guide-card"><span class="guide-card-tag">${isNepali ? 'स्रोत' : 'Resource'}</span><h3 class="guide-card-title"><a href="${item[0]}">${item[1]}</a></h3><p class="guide-card-desc">${item[2]}</p></article>`).join('')}</div>
  </section>
  <!-- CONTENT:blog-links:end -->`;
    patchExisting(`${isNepali ? 'ne/' : ''}blog/index.html`, 'CONTENT:blog-links', block, /<\/main>/);
    const target = path.join(root, `${isNepali ? 'ne/' : ''}blog/index.html`);
    const source = fs.readFileSync(target, 'utf8');
    const updated = source.replace(/<main id="main-content"(?![^>]*data-pagefind-body)/, '<main id="main-content" data-pagefind-body');
    if (updated !== source) fs.writeFileSync(target, updated, 'utf8');
  });
}

function updateSitemap(paths) {
  const file = path.join(root, 'sitemap.xml');
  let sitemap = fs.readFileSync(file, 'utf8');
  const known = new Set(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1]));
  const groups = new Map();
  paths.forEach((url) => {
    const pair = url.replace(`${site}/ne/`, `${site}/`).replace(`${site}/ne`, `${site}`);
    if (!groups.has(pair)) groups.set(pair, []);
    groups.get(pair).push(url);
  });
  const additions = [];
  groups.forEach((urls) => {
    const en = urls.find((url) => !url.includes('/ne/')) || urls.find((url) => url.endsWith('/ne') || url.endsWith('/ne/'));
    const ne = urls.find((url) => url.includes('/ne/')) || (en && en.endsWith('/ne') ? en : null);
    urls.forEach((url) => {
      if (known.has(url)) return;
      const currentEn = en || url;
      const currentNe = ne || url;
      additions.push(`  <url>
    <loc>${url}</loc>
    <lastmod>${reviewed}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${currentEn}" />
    <xhtml:link rel="alternate" hreflang="ne" href="${currentNe}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${currentEn}" />
  </url>`);
      known.add(url);
    });
  });
  if (additions.length) {
    sitemap = sitemap.replace('</urlset>', `${additions.join('\n')}\n</urlset>`);
    fs.writeFileSync(file, sitemap, 'utf8');
  }
}

function main() {
  const cities = readJson('cities.json');
  const places = readJson('places.json');
  const videos = readJson('videos.json');
  const jobs = readJson('jobs.json');
  const glossary = readJson('glossary.json');
  const guides = readJson('guides.json');
  cityPages(cities, places);
  videosPages(videos);
  jobsPages(jobs);
  policyPages();
  glossaryPages(glossary);
  templateHub();
  emergencyPages();
  ['en', 'ne'].forEach((lang) => {
    payslipPage(lang, glossary);
    contractPage(lang, glossary);
  });
  guidePages(guides);
  blogLinks();
  const pages = [];
  ['en', 'ne'].forEach((lang) => {
    const prefix = lang === 'ne' ? '/ne' : '';
    ['/cities/', ...cities.map((city) => `/cities/${city.slug}/`), '/videos/', '/jobs/', '/job-posting-policy/', '/templates/', '/templates/payslip/', '/templates/employment-contract/', '/glossary/', '/emergency/', ...videos.map((video) => `/videos/${video.slug || video.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}/`), ...guides.map((guide) => `/guides/${guide.slug}/`)].forEach((route) => {
      pages.push(`${site}${prefix}${route}`);
    });
  });
  updateSitemap(pages);
  console.log(`Generated ${cities.length} city guides, ${videos.length} video pages, ${glossary.length} glossary terms, and bilingual template/policy pages.`);
}

main();
