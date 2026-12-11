'use strict';

document.addEventListener('DOMContentLoaded', function() {
  var form = document.getElementById('site-search-form');
  var input = document.getElementById('site-search-query');
  var resultsList = document.getElementById('site-search-results');
  var status = document.getElementById('site-search-status');
  if (!form || !input || !resultsList || !status) return;

  var params = new URLSearchParams(window.location.search);
  input.value = params.get('q') || '';
  var pagefindPromise;

  function loadPagefind() {
    if (!pagefindPromise) pagefindPromise = import('/pagefind/pagefind.js');
    return pagefindPromise;
  }

  function runSearch(query) {
    status.className = 'newsletter-status';
    resultsList.replaceChildren();
    if (!query.trim()) {
      status.textContent = '';
      return;
    }

    status.className = 'newsletter-status';
    status.textContent = document.documentElement.lang === 'ne' ? 'खोज्दै…' : 'Searching…';
    loadPagefind().then(function(pagefind) {
      return pagefind.search(query);
    }).then(function(search) {
      return Promise.all(search.results.map(function(result) {
        return result.data();
      }));
    }).then(function(pages) {
      var preferredLanguage = document.documentElement.lang || 'en';
      pages.sort(function(a, b) {
        var aLanguage = a.url.indexOf('/ne/') === 0 ? 'ne' : 'en';
        var bLanguage = b.url.indexOf('/ne/') === 0 ? 'ne' : 'en';
        return (bLanguage === preferredLanguage) - (aLanguage === preferredLanguage);
      });

      if (!pages.length) {
        var isNepali = document.documentElement.lang === 'ne';
        status.textContent = isNepali
          ? 'कुनै नतिजा भेटिएन। यहाँबाट सुरु गर्नुहोस् वा प्रश्नोत्तर हेर्नुहोस्।'
          : 'No results found. Try the Start Here page or FAQ.';
        [
          {
            href: isNepali ? '/ne/start-here/' : '/start-here/',
            text: isNepali ? 'यहाँबाट सुरु गर्नुहोस्' : 'Start Here'
          },
          {
            href: isNepali ? '/ne/faq/' : '/faq/',
            text: isNepali ? 'बारम्बार सोधिने प्रश्नहरू' : 'Frequently Asked Questions'
          }
        ].forEach(function(suggestion) {
          var item = document.createElement('li');
          var link = document.createElement('a');
          link.href = suggestion.href;
          link.textContent = suggestion.text;
          item.appendChild(link);
          resultsList.appendChild(item);
        });
        return;
      }
      status.textContent = document.documentElement.lang === 'ne'
        ? pages.length + ' वटा परिणाम भेटिए।'
        : pages.length + ' results found.';
      pages.forEach(function(page) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = page.url;
        link.textContent = page.meta.title || page.url;
        var excerpt = document.createElement('p');
        excerpt.textContent = page.excerpt || '';
        item.appendChild(link);
        item.appendChild(excerpt);
        resultsList.appendChild(item);
      });
    }).catch(function(error) {
      console.error('Page search failed:', error);
      status.textContent = document.documentElement.lang === 'ne'
        ? 'खोज सेवा अहिले उपलब्ध छैन। कृपया पछि फेरि प्रयास गर्नुहोस्।'
        : 'Search is unavailable right now. Please try again later.';
    });
  }

  form.addEventListener('submit', function(event) {
    event.preventDefault();
    var query = input.value.trim();
    var url = new URL(window.location.href);
    url.searchParams.set('q', query);
    window.history.replaceState({}, '', url);
    runSearch(query);
  });

  if (input.value) runSearch(input.value);
});
