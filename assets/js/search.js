'use strict';

(function() {
  var form = document.getElementById('site-search-form');
  var input = document.getElementById('site-search-query');
  var status = document.getElementById('site-search-status');
  var resultsList = document.getElementById('site-search-results');
  if (!form || !input || !status || !resultsList) return;

  var isNepali = document.documentElement.lang === 'ne';
  var messages = isNepali
    ? {
        searching: 'खोजिँदैछ...',
        empty: 'कृपया खोज्नका लागि शब्द लेख्नुहोस्।',
        none: 'कुनै नतिजा भेटिएन। अर्को शब्द प्रयास गर्नुहोस्।',
        count: function(n) { return n + ' नतिजा भेटियो।'; },
        error: 'अहिले खोज लोड गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।',
        untitled: 'शीर्षक नभएको पृष्ठ'
      }
    : {
        searching: 'Searching...',
        empty: 'Please enter a word or topic to search.',
        none: 'No results found. Try another keyword.',
        count: function(n) { return n + (n === 1 ? ' result found.' : ' results found.'); },
        error: 'Search could not be loaded right now. Please try again.',
        untitled: 'Untitled page'
      };

  var pagefindPromise = null;

  function loadPagefind() {
    if (!pagefindPromise) {
      pagefindPromise = import('/pagefind/pagefind.js').then(function(pf) {
        if (typeof pf.init === 'function') {
          pf.init();
        }
        return pf;
      });
    }
    return pagefindPromise;
  }

  function appendExcerpt(container, excerptHtml) {
    var template = document.createElement('template');
    template.innerHTML = String(excerptHtml || '');
    Array.prototype.forEach.call(template.content.childNodes, function(node) {
      if (node.nodeType === 3) {
        container.appendChild(document.createTextNode(node.textContent));
      } else if (node.nodeType === 1 && node.tagName === 'MARK') {
        var mark = document.createElement('mark');
        mark.textContent = node.textContent;
        container.appendChild(mark);
      } else {
        container.appendChild(document.createTextNode(node.textContent || ''));
      }
    });
  }

  function runSearch(rawQuery) {
    var query = String(rawQuery || '').trim();
    resultsList.replaceChildren();
    if (!query) {
      status.textContent = messages.empty;
      return;
    }

    status.textContent = messages.searching;
    loadPagefind()
      .then(function(pf) {
        return pf.search(query);
      })
      .then(function(search) {
        var hits = Array.isArray(search && search.results) ? search.results.slice(0, 20) : [];
        if (!hits.length) {
          status.textContent = messages.none;
          return null;
        }
        status.textContent = messages.count(search.results.length);
        return Promise.all(hits.map(function(hit) { return hit.data(); }));
      })
      .then(function(items) {
        if (!items) return;
        items.forEach(function(item) {
          if (!item || !item.url) return;
          var li = document.createElement('li');
          var link = document.createElement('a');
          link.href = item.url;
          link.textContent = (item.meta && item.meta.title) || messages.untitled;
          li.appendChild(link);
          if (item.excerpt) {
            var p = document.createElement('p');
            appendExcerpt(p, item.excerpt);
            li.appendChild(p);
          }
          resultsList.appendChild(li);
        });
      })
      .catch(function(error) {
        console.error('Pagefind search failed:', error);
        status.textContent = messages.error;
      });
  }

  form.addEventListener('submit', function(event) {
    event.preventDefault();
    var query = input.value.trim();
    var url = new URL(window.location.href);
    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url.toString());
    runSearch(query);
  });

  var initialQuery = new URLSearchParams(window.location.search).get('q') || '';
  if (initialQuery.trim()) {
    input.value = initialQuery;
    runSearch(initialQuery);
  }
})();
