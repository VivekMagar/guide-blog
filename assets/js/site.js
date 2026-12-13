/**
 * Sathi Romania (साथी रोमानिया) — Client-Side Behaviors
 * Warm, accessible, mobile-first companion script.
 * Handles mobile drawer, thumb navigation bar, quick converter presets,
 * language switching, dark/light mode toggle, checklists with localStorage,
 * newsletter subscription, and analytics.
 */

'use strict';

document.addEventListener('DOMContentLoaded', function() {
  initMobileNav();
  initMobileBottomNav();
  initTheme();
  initLanguageSwitch();
  initLanguagePreference();
  initChecklists();
  initQuickPresets();
  initNewsletter();
  initAnalytics();
  initCommunityButtons();
  initShareButtons();
  initHeaderSearch();
  initHeaderEmergencyLink();
  initApprovedStories();
  initEmergencyFooterLink();
  initContentFooterLinks();
  initPWA();
});

function initEmergencyFooterLink() {
  var isNepali = document.documentElement.lang === 'ne';
  var href = isNepali ? '/ne/emergency/' : '/emergency/';
  var links = document.querySelector('.footer-links');
  if (links && links.querySelector('a[href="' + href + '"]')) return;
  var link = document.createElement('a');
  link.href = href;
  link.textContent = isNepali ? 'आपतकालीन सम्पर्क' : 'Emergency contacts';
  if (links) {
    var item = document.createElement('li');
    item.appendChild(link);
    links.appendChild(item);
    return;
  }

  var footer = document.querySelector('.site-footer .container');
  if (!footer) return;
  var paragraph = document.createElement('p');
  paragraph.className = 'footer-emergency-link';
  paragraph.appendChild(link);
  footer.appendChild(paragraph);
}

function initContentFooterLinks() {
  var isNepali = document.documentElement.lang === 'ne';
  var links = document.querySelector('.footer-links');
  if (!links) return;
  var items = isNepali
    ? [
      ['/ne/cities/', 'सहर गाइड'],
      ['/ne/videos/', 'नेपाली भिडियो'],
      ['/ne/jobs/', 'पुष्टि भएका रोजगारी'],
      ['/ne/templates/', 'सम्झौता र तलब पर्ची'],
      ['/ne/glossary/', 'शब्दावली']
    ]
    : [
      ['/cities/', 'City guides'],
      ['/videos/', 'Nepali videos'],
      ['/jobs/', 'Verified jobs'],
      ['/templates/', 'Contract & payslip guides'],
      ['/glossary/', 'Glossary']
    ];
  items.forEach(function(item) {
    if (links.querySelector('a[href="' + item[0] + '"]')) return;
    var listItem = document.createElement('li');
    var link = document.createElement('a');
    link.href = item[0];
    link.textContent = item[1];
    listItem.appendChild(link);
    links.appendChild(listItem);
  });
}

function initHeaderEmergencyLink() {
  var actions = document.querySelector('.header-actions');
  if (!actions || actions.querySelector('.header-emergency-link')) return;

  var isNepali = document.documentElement.lang === 'ne';
  var link = document.createElement('a');
  link.className = 'header-emergency-link';
  link.href = isNepali ? '/ne/emergency/' : '/emergency/';
  link.setAttribute('aria-label', isNepali ? 'आपतकालीन सम्पर्क' : 'Emergency contacts');
  link.setAttribute('title', isNepali ? 'आपतकालीन सम्पर्क' : 'Emergency contacts');
  link.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h4l2 5-3 2a14 14 0 0 0 4 4l2-3 5 2v4a2 2 0 0 1-2 2C10 19 5 14 5 5a2 2 0 0 1 2-2Z"></path></svg>';
  var text = document.createElement('span');
  text.className = 'header-emergency-text';
  text.textContent = isNepali ? 'आपतकालीन सम्पर्क' : 'Emergency contacts';
  link.appendChild(text);

  var search = actions.querySelector('.header-search');
  if (search && search.nextSibling) {
    actions.insertBefore(link, search.nextSibling);
  } else {
    actions.appendChild(link);
  }
}

function initPWA() {
  if (!document.querySelector('link[rel="manifest"]')) {
    var manifest = document.createElement('link');
    manifest.rel = 'manifest';
    manifest.href = '/manifest.webmanifest';
    document.head.appendChild(manifest);
  }

  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    navigator.serviceWorker.register('/sw.js').catch(function(error) {
      console.error('Service worker registration failed:', error);
    });
  }
}

// ── Mobile Sticky Bottom Action Bar (Thumb Navigation) ────────────────────────
function initMobileBottomNav() {
  if (document.querySelector('.sathi-bottom-bar')) return;

  var path = window.location.pathname.toLowerCase();
  var isNepali = path.indexOf('/ne/') !== -1 || document.documentElement.lang === 'ne';

  // Base URLs
  var homeUrl = isNepali ? '/ne/' : '/';
  var startUrl = isNepali ? '/ne/start-here/' : '/start-here/';
  var sendUrl = isNepali ? '/ne/send-money/' : '/send-money/';
  var blogUrl = isNepali ? '/ne/blog/' : '/blog/';
  var communityUrl = isNepali ? '/ne/community/' : '/community/';

  // Tab labels
  var labels = isNepali ? {
    home: 'गृह',
    start: 'सुरुवात',
    send: 'पैसा',
    guides: 'गाइड',
    help: 'मद्दत'
  } : {
    home: 'Home',
    start: 'Start',
    send: 'Send',
    guides: 'Guides',
    help: 'Help'
  };

  // Determine active tab
  var isHome = path === '/' || path === '/index.html' || path === '/ne/' || path === '/ne/index.html';
  var isStart = path.indexOf('/start-here') !== -1;
  var isSend = path.indexOf('/send-money') !== -1;
  var isBlog = path.indexOf('/blog') !== -1 || path.indexOf('/guides/') !== -1;
  var isCommunity = path.indexOf('/community') !== -1;

  var bar = document.createElement('nav');
  bar.className = 'sathi-bottom-bar';
  bar.setAttribute('aria-label', isNepali ? 'द्रुत मोबाइल नेभिगेसन' : 'Quick Mobile Navigation');

  bar.innerHTML = [
    '<a href="' + homeUrl + '" class="sathi-bottom-tab' + (isHome ? ' active' : '') + '">',
    '  <span class="tab-icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></span>',
    '  <span>' + labels.home + '</span>',
    '</a>',
    '<a href="' + startUrl + '" aria-label="' + (isNepali ? 'यहाँबाट सुरु गर्नुहोस्' : 'Start Here') + '" class="sathi-bottom-tab' + (isStart ? ' active' : '') + '">',
    '  <span class="tab-icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V5a3 3 0 0 1 6 0v3"/></svg></span>',
    '  <span>' + labels.start + '</span>',
    '</a>',
    '<a href="' + sendUrl + '" class="sathi-bottom-tab' + (isSend ? ' active' : '') + '">',
    '  <span class="tab-icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/><path d="M4 5v14"/></svg></span>',
    '  <span>' + labels.send + '</span>',
    '</a>',
    '<a href="' + blogUrl + '" class="sathi-bottom-tab' + (isBlog ? ' active' : '') + '">',
    '  <span class="tab-icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22"/><path d="M8 7h8M8 11h8"/></svg></span>',
    '  <span>' + labels.guides + '</span>',
    '</a>',
    '<a href="' + communityUrl + '" class="sathi-bottom-tab' + (isCommunity ? ' active' : '') + '">',
    '  <span class="tab-icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.6 1.3c-.9 1.2-2.2 1.3-2.2 3"/><path d="M12 17h.01"/></svg></span>',
    '  <span>' + labels.help + '</span>',
    '</a>'
  ].join('\n');

  document.body.appendChild(bar);
}

// ── Quick Converter Presets ───────────────────────────────────────────────────
function initQuickPresets() {
  document.addEventListener('click', function(e) {
    var btn = e.target.closest('.quick-preset-btn');
    if (!btn) return;
    
    var val = btn.getAttribute('data-val') || btn.textContent.replace(/[^0-9]/g, '');
    if (!val) return;

    // Check for homepage calc input or comparison amount input
    var targetInput = document.getElementById('home-calc-ron') ||
                      document.getElementById('cmp-amount') ||
                      document.getElementById('conv-input-ron');

    if (targetInput) {
      targetInput.value = val;
      // Trigger native input event so calculators update automatically
      targetInput.dispatchEvent(new Event('input', { bubbles: true }));
      targetInput.dispatchEvent(new Event('change', { bubbles: true }));

      // Highlight active preset button
      var parent = btn.parentElement;
      if (parent) {
        parent.querySelectorAll('.quick-preset-btn').forEach(function(b) {
          b.style.background = '';
          b.style.color = '';
        });
        btn.style.background = 'var(--accent)';
        btn.style.color = '#ffffff';
      }
    }
  });
}

// ── Mobile Navigation Drawer ──────────────────────────────────────────────────
function initMobileNav() {
  var toggle = document.querySelector('.mobile-nav-toggle');
  var drawer = document.querySelector('.mobile-nav-drawer');
  if (!toggle || !drawer) return;

  toggle.addEventListener('click', function() {
    var isOpen = drawer.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  });

  drawer.querySelectorAll('.nav-link').forEach(function(link) {
    link.addEventListener('click', function() {
      drawer.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

// ── Theme (Dark / Light Mode) ─────────────────────────────────────────────────
function getPreferredTheme() {
  var saved = null;
  try { saved = localStorage.getItem('sathi_theme'); } catch(e) {}
  if (saved === 'dark' || saved === 'light') return saved;
  var current = document.documentElement.getAttribute('data-theme');
  if (current === 'dark' || current === 'light') return current;
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function toggleTheme() {
  var current = document.documentElement.getAttribute('data-theme') || getPreferredTheme();
  var nextTheme = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', nextTheme);
  try { localStorage.setItem('sathi_theme', nextTheme); } catch(e) {}
  updateThemeIcon(nextTheme);

  // If rate chart is active on the page, re-render with matching palette
  if (typeof buildChart === 'function' && typeof rateData !== 'undefined' && rateData && rateData.history) {
    buildChart(rateData.history);
  }
}

function updateThemeIcon(theme) {
  var icons = document.querySelectorAll('.theme-icon');
  var btns = document.querySelectorAll('.theme-toggle-btn');
  var isDark = theme === 'dark';
  var isNepali = document.documentElement.lang === 'ne';
  
  icons.forEach(function(icon) {
    icon.textContent = isDark ? '☼' : '◐';
  });
  btns.forEach(function(btn) {
    var label = isNepali
      ? (isDark ? 'उज्यालो थिम खोल्नुहोस्' : 'अँध्यारो थिम खोल्नुहोस्')
      : (isDark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  });
}

function initTheme() {
  var theme = getPreferredTheme();
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);

  // Bind to any theme toggle buttons on the page that do not have an inline onclick handler
  var btns = document.querySelectorAll('.theme-toggle-btn');
  btns.forEach(function(btn) {
    if (!btn.getAttribute('onclick')) {
      btn.addEventListener('click', toggleTheme);
    }
  });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
      if (!localStorage.getItem('sathi_theme')) {
        var newTheme = e.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        updateThemeIcon(newTheme);
        if (typeof buildChart === 'function' && typeof rateData !== 'undefined' && rateData && rateData.history) {
          buildChart(rateData.history);
        }
      }
    });
  }
}

// Expose functions globally for inline onclick handlers
window.toggleTheme = toggleTheme;
window.initTheme = initTheme;
window.updateThemeIcon = updateThemeIcon;

// ── Language Switch Handler (EN / NP) ─────────────────────────────────────────
function initLanguageSwitch() {
  var langButtons = document.querySelectorAll('.lang-btn');
  langButtons.forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      var targetLang = btn.getAttribute('data-lang') || btn.getAttribute('lang');
      if (!targetLang) return;
      setLanguageChoice(targetLang);

      // If running via file:// protocol directly from desktop, adjust relative URL safely
      if (window.location.protocol === 'file:') {
        e.preventDefault();
        var currentHref = window.location.href;
        if (targetLang === 'ne' && !currentHref.includes('/ne/')) {
          if (currentHref.endsWith('index.html')) {
            window.location.href = currentHref.replace(/index\.html$/, 'ne/index.html');
          } else {
            window.location.href = currentHref.replace(/\/?$/, '/ne/index.html');
          }
        } else if (targetLang === 'en' && currentHref.includes('/ne/')) {
          window.location.href = currentHref.replace(/\/ne\//, '/');
        }
      }
    });
  });
}

function setLanguageChoice(choice) {
  try {
    localStorage.setItem('sathi_language_choice', choice);
  } catch (e) {}
}

function getLanguageChoice() {
  try {
    var choice = localStorage.getItem('sathi_language_choice');
    if (choice === 'en' || choice === 'ne' || choice === 'dismissed') return choice;

    var legacyChoice = localStorage.getItem('sathi_lang');
    if (legacyChoice === 'en' || legacyChoice === 'ne') {
      localStorage.setItem('sathi_language_choice', legacyChoice);
      localStorage.removeItem('sathi_lang');
      return legacyChoice;
    }
  } catch (e) {}
  return null;
}

function prefersNepali() {
  var languages = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ''];
  return languages.some(function(language) {
    return /^ne(?:-|$)/i.test(language);
  });
}

function initLanguagePreference() {
  if (/(googlebot|bingbot|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebookexternalhit|twitterbot)/i.test(navigator.userAgent || '')) {
    return;
  }

  var choice = getLanguageChoice();
  var path = window.location.pathname.toLowerCase();
  if (choice === 'ne' && document.documentElement.lang === 'en' &&
      (path === '/' || path === '/index.html')) {
    window.location.replace('/ne/');
    return;
  }

  if (document.documentElement.lang !== 'en' || choice || !prefersNepali()) return;

  var banner = document.getElementById('language-suggestion');
  if (!banner) return;

  var nepaliLink = document.querySelector('.lang-btn[data-lang="ne"]');
  var bannerLink = banner.querySelector('.language-suggestion-link');
  if (bannerLink) bannerLink.href = nepaliLink ? nepaliLink.href : '/ne/';

  banner.hidden = false;
  if (bannerLink) {
    bannerLink.addEventListener('click', function() {
      setLanguageChoice('ne');
    });
  }

  var dismissButton = banner.querySelector('.language-suggestion-dismiss');
  if (dismissButton) {
    dismissButton.addEventListener('click', function() {
      setLanguageChoice('dismissed');
      banner.hidden = true;
    });
  }
}

// ── Interactive Checklist with LocalStorage Persistence ────────────────────────
function initChecklists() {
  var guideSlug = document.body.dataset.slug;
  if (!guideSlug) return;

  var checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
  if (checkboxes.length === 0) return;

  var storageKey = 'sathi_chk_' + guideSlug;
  var saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  } catch (e) {
    saved = {};
  }

  function updateItemState(box) {
    var item = box.closest('.checklist-item');
    if (!item) return;
    if (box.checked) {
      item.style.borderColor = 'var(--up-border)';
      item.style.background = 'var(--up-light)';
    } else {
      item.style.borderColor = '';
      item.style.background = '';
    }
  }

  checkboxes.forEach(function(box, idx) {
    if (saved[idx]) {
      box.checked = true;
      updateItemState(box);
    }
    box.addEventListener('change', function() {
      saved[idx] = box.checked;
      updateItemState(box);
      try {
        localStorage.setItem(storageKey, JSON.stringify(saved));
      } catch (e) {}
    });
  });
}

// ── Newsletter Subscription Handler ───────────────────────────────────────────
function initNewsletter() {
  var forms = document.querySelectorAll('.newsletter-form[action="/.netlify/functions/newsletter"]');
  forms.forEach(function(form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      var emailInput = form.querySelector('.newsletter-input');
      var consentBox = form.querySelector('.newsletter-consent input');
      var statusBox = form.querySelector('.newsletter-status');
      var btn = form.querySelector('button[type="submit"]');
      var isNepali = document.documentElement.lang === 'ne';

      if (!emailInput || !emailInput.validity.valid || !consentBox || !consentBox.checked) {
        if (statusBox) {
          statusBox.textContent = form.dataset.errInvalid ||
            (isNepali ? 'कृपया सही इमेल लेख्नुहोस् र सहमतिको बाकसमा चिन्ह लगाउनुहोस्।' : 'Please provide a valid email and check the consent box.');
          statusBox.className = 'newsletter-status error';
        }
        return;
      }

      var endpoint = form.getAttribute('action');
      var origBtnText = btn ? btn.textContent : '';
      if (btn) {
        btn.disabled = true;
        btn.textContent = '...';
      }

      try {
        var response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: emailInput.value.trim(),
            consent: consentBox.checked,
            lang: document.documentElement.lang || 'en',
            companyWebsite: form.querySelector('[name="companyWebsite"]').value
          })
        });
        if (!response.ok) throw new Error('Newsletter signup failed: ' + response.status);

        if (statusBox) {
          statusBox.textContent = isNepali
            ? 'धन्यवाद! सदस्यता पुष्टि गर्न आफ्नो इमेल जाँच गर्नुहोस्।'
            : 'Thanks! Please check your email to confirm your subscription.';
          statusBox.className = 'newsletter-status success';
        }
        emailInput.value = '';
        if (consentBox) consentBox.checked = false;
      } catch (err) {
        console.error(err);
        if (statusBox) {
          statusBox.textContent = isNepali
            ? 'सदस्यता गर्न सकिएन। कृपया केही समयपछि फेरि प्रयास गर्नुहोस्।'
            : 'We could not subscribe you. Please try again in a little while.';
          statusBox.className = 'newsletter-status error';
        }
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = origBtnText;
        }
      }
    });
  });
}

// ── Community Links and Page Sharing ─────────────────────────────────────────
function initCommunityButtons() {
  var slug = document.body.dataset.slug;
  fetch('/data/site-config.json')
    .then(function(response) {
      if (!response.ok) throw new Error('Unable to load site configuration.');
      return response.json();
    })
    .then(function(config) {
      var isNepali = document.documentElement.lang === 'ne';
      var labels = isNepali
        ? { title: 'हाम्रो समुदायमा जोडिनुहोस्', facebook: 'Facebook समूह', whatsapp: 'WhatsApp समूह', viber: 'Viber समुदाय' }
        : { title: 'Join our community', facebook: 'Facebook group', whatsapp: 'WhatsApp group', viber: 'Viber community' };
      var links = [
        { url: config.facebookGroupUrl, label: labels.facebook, icon: 'facebook' },
        { url: config.whatsappGroupUrl, label: labels.whatsapp, icon: 'whatsapp' },
        { url: config.viberCommunityUrl, label: labels.viber, icon: 'viber' }
      ].filter(function(item) {
        return isSafeCommunityUrl(item.url);
      });

      if ((slug === 'home' || slug === 'community') && links.length) {
        var section = document.createElement('section');
        section.className = 'card community-join-card';
        section.setAttribute('aria-labelledby', 'community-join-title');

        var heading = document.createElement('h2');
        heading.className = 'section-title';
        heading.id = 'community-join-title';
        heading.textContent = labels.title;
        section.appendChild(heading);
        section.appendChild(createCommunityLinks(links, false));

        var target = document.querySelector('.community-experience-section .container') || document.querySelector('#main-content');
        if (target) target.appendChild(section);
      }

      var footerTarget = document.querySelector('.site-footer .footer-col') ||
        document.querySelector('.site-footer .container');
      if (footerTarget && links.length) {
        var footerCommunity = document.createElement('section');
        footerCommunity.className = 'footer-community';
        var footerTitle = document.createElement('h3');
        footerTitle.className = 'footer-community-title';
        footerTitle.textContent = labels.title;
        footerCommunity.appendChild(footerTitle);
        footerCommunity.appendChild(createCommunityLinks(links, true));
        footerTarget.appendChild(footerCommunity);
      }

      var email = typeof config.contactEmail === 'string' ? config.contactEmail.trim() : '';
      if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        var footerLists = document.querySelectorAll('.site-footer .footer-links');
        var legalList = footerLists[footerLists.length - 1];
        if (legalList && !legalList.querySelector('a[href^="mailto:"]')) {
          var emailItem = document.createElement('li');
          var emailLink = document.createElement('a');
          emailLink.href = 'mailto:' + email;
          emailLink.textContent = email;
          emailItem.appendChild(emailLink);
          legalList.appendChild(emailItem);
        }
      }
    })
    .catch(function(error) {
      console.error('Unable to load community links:', error);
    });
}

function isSafeCommunityUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch (error) {
    return false;
  }
}

function createCommunityLinks(links, compact) {
  var actions = document.createElement('div');
  actions.className = compact ? 'community-join-actions footer-community-links' : 'community-join-actions';
  var icons = {
    facebook: '<circle cx="12" cy="8" r="3"></circle><path d="M5 20a7 7 0 0 1 14 0"></path>',
    whatsapp: '<path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19l1-4.5A7.5 7.5 0 1 1 20 11.5Z"></path><path d="M9 9.5c.5 2 2 3.5 4 4"></path>',
    viber: '<path d="M4 5h16v11H9l-5 4V5Z"></path><path d="M8 9h8M8 12h5"></path>'
  };
  links.forEach(function(item) {
    var link = document.createElement('a');
    link.className = 'btn btn-secondary community-network-link';
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[item.icon] + '</svg>';
    link.appendChild(document.createTextNode(item.label));
    actions.appendChild(link);
  });
  return actions;
}

function initShareButtons() {
  var path = window.location.pathname;
  var isGuide = /\/guides\/[^/]+\/?$/.test(path) || /\/(?:start-here|cost-of-living)\/?$/.test(path);
  var isTool = /\/tools(?:\/|$)/.test(path) || /\/send-money\/?$/.test(path) ||
    /\/avoid-scams\/?$/.test(path);
  var isContentPage = /\/(?:cities|videos|templates|glossary|job-posting-policy)(?:\/|$)/.test(path) ||
    /\/jobs\/?$/.test(path);
  var isHome = document.body.dataset.slug === 'home';
  if (!isHome && !isGuide && !isTool && !isContentPage) return;

  var isNepali = document.documentElement.lang === 'ne';
  var shareTitle = isNepali ? 'साथी रोमानिया' : 'Sathi Romania';
  var canonical = document.querySelector('link[rel="canonical"]');
  var pageUrl = canonical ? canonical.href : new URL(window.location.pathname, window.location.origin).href;
  var shareText = isNepali
    ? 'उपयोगी जानकारीका लागि यो पृष्ठ हेर्नुहोस्:'
    : 'Take a look at this useful guide:';
  var encodedText = encodeURIComponent(shareText + ' ' + pageUrl);
  var encodedUrl = encodeURIComponent(pageUrl);
  var encodedQuote = encodeURIComponent(shareText);
  var section = document.createElement('section');
  section.className = 'community-share-links';
  section.setAttribute('aria-labelledby', 'share-page-title');

  var heading = document.createElement('h2');
  heading.className = 'section-title';
  heading.id = 'share-page-title';
  heading.textContent = isNepali ? 'यो पृष्ठ साझा गर्नुहोस्' : 'Share this page';
  section.appendChild(heading);

  var actions = document.createElement('div');
  actions.className = 'community-join-actions';
  [
    { label: 'WhatsApp', href: 'https://wa.me/?text=' + encodedText },
    { label: 'Viber', href: 'viber://forward?text=' + encodedText },
    { label: 'Facebook', href: 'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl + '&quote=' + encodedQuote }
  ].forEach(function(item) {
    var link = document.createElement('a');
    link.className = 'btn btn-secondary';
    link.href = item.href;
    link.textContent = item.label;
    link.rel = 'noopener noreferrer';
    if (item.label !== 'Viber') {
      link.target = '_blank';
    }
    actions.appendChild(link);
  });

  var copyButton = document.createElement('button');
  copyButton.type = 'button';
  copyButton.className = 'btn btn-secondary';
  copyButton.textContent = isNepali ? 'लिङ्क प्रतिलिपि गर्नुहोस्' : 'Copy link';
  actions.appendChild(copyButton);

  var status = document.createElement('p');
  status.className = 'community-share-status';
  status.setAttribute('role', 'status');
  section.appendChild(actions);
  section.appendChild(status);

  if (navigator.share && window.matchMedia('(max-width: 768px)').matches) {
    var shareButton = document.createElement('button');
    shareButton.type = 'button';
    shareButton.className = 'btn btn-primary';
    shareButton.textContent = isNepali ? 'साझा गर्नुहोस्' : 'Share';
    shareButton.addEventListener('click', function() {
      navigator.share({ title: shareTitle, text: shareText, url: pageUrl }).catch(function(error) {
        if (error.name !== 'AbortError') console.error('Unable to share this page:', error);
      });
    });
    actions.insertBefore(shareButton, actions.firstChild);
  }

  copyButton.addEventListener('click', function() {
    function showCopyResult(success) {
      status.textContent = isNepali
        ? (success ? 'लिङ्क प्रतिलिपि भयो।' : 'लिङ्क प्रतिलिपि गर्न सकिएन।')
        : (success ? 'Link copied.' : 'Could not copy the link.');
    }

    function fallbackCopy() {
      var textarea = document.createElement('textarea');
      textarea.value = pageUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      var copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (error) {
        console.error('Unable to copy the page link:', error);
      }
      textarea.remove();
      showCopyResult(copied);
    }

    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      fallbackCopy();
      return;
    }
    navigator.clipboard.writeText(pageUrl).then(function() {
      showCopyResult(true);
    }).catch(function(error) {
      console.error('Unable to copy the page link:', error);
      fallbackCopy();
    });
  });

  var main = document.querySelector('#main-content');
  if (main) main.appendChild(section);
}

function initHeaderSearch() {
  var actions = document.querySelector('.header-actions');
  if (!actions || actions.querySelector('.header-search')) return;
  var isNepali = document.documentElement.lang === 'ne';
  var searchPath = isNepali ? '/ne/search/' : '/search/';
  var search = document.createElement('details');
  search.className = 'header-search';
  search.setAttribute('data-pagefind-ignore', '');
  var summary = document.createElement('summary');
  summary.setAttribute('aria-label', isNepali ? 'खोज्नुहोस्' : 'Search');
  summary.setAttribute('title', isNepali ? 'खोज्नुहोस्' : 'Search');
  summary.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="m16 16 4 4"></path></svg>';
  var form = document.createElement('form');
  form.action = searchPath;
  form.method = 'get';
  form.setAttribute('role', 'search');
  var input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.className = 'newsletter-input';
  input.placeholder = isNepali ? 'गाइड खोज्नुहोस्' : 'Search guides';
  input.setAttribute('aria-label', isNepali ? 'गाइड र पृष्ठहरू खोज्नुहोस्' : 'Search guides and pages');
  input.required = true;
  var button = document.createElement('button');
  button.type = 'submit';
  button.className = 'btn btn-secondary';
  button.textContent = isNepali ? 'खोज्नुहोस्' : 'Search';
  form.appendChild(input);
  form.appendChild(button);
  search.appendChild(summary);
  search.appendChild(form);
  var languageSwitch = actions.querySelector('.lang-switch');
  if (languageSwitch && languageSwitch.nextSibling) {
    actions.insertBefore(search, languageSwitch.nextSibling);
  } else {
    actions.insertBefore(search, actions.firstChild);
  }
  search.addEventListener('toggle', function() {
    if (search.open) input.focus();
  });
}

function initApprovedStories() {
  var storiesCard = document.querySelector('.community-stories-card');
  var storyList = document.getElementById('community-stories-list');
  if (!storiesCard || !storyList) return;

  storiesCard.hidden = true;
  fetch('/data/stories.json')
    .then(function(response) {
      if (!response.ok) throw new Error('Unable to load approved community stories.');
      return response.json();
    })
    .then(function(stories) {
      if (!Array.isArray(stories)) throw new Error('Community stories must be a JSON array.');
      var language = document.documentElement.lang === 'ne' ? 'ne' : 'en';
      var approvedStories = stories.filter(function(story) {
        return story && story.approved === true && story.lang === language &&
          typeof story.text === 'string' && story.text.trim();
      });
      if (!approvedStories.length) return;

      storyList.replaceChildren();
      approvedStories.forEach(function(story) {
        var article = document.createElement('article');
        article.className = 'community-story';
        var header = document.createElement('div');
        header.className = 'community-story-header';
        var author = document.createElement('span');
        author.textContent = [story.name, story.city].filter(Boolean).join(' · ') || (language === 'ne' ? 'नाम नखुलाइएको' : 'Anonymous');
        header.appendChild(author);
        article.appendChild(header);
        var text = document.createElement('p');
        text.textContent = story.text;
        article.appendChild(text);
        storyList.appendChild(article);
      });
      storiesCard.hidden = false;
    })
    .catch(function(error) {
      console.error('Unable to load approved community stories:', error);
    });
}

// ── Privacy-Friendly Analytics (Plausible / Umami) ───────────────────────────
function initAnalytics() {
  if (!window.__SATHI_ANALYTICS_CONFIG__) return;
  var cfg = window.__SATHI_ANALYTICS_CONFIG__;
  if (!cfg.enabled || !cfg.domain) return;

  var script = document.createElement('script');
  script.defer = true;
  script.setAttribute('data-domain', cfg.domain);
  script.src = cfg.src || 'https://plausible.io/js/script.js';
  document.head.appendChild(script);
}
