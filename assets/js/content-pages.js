'use strict';

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('[data-place-filter]').forEach(function(filter) {
    filter.addEventListener('change', function() {
      var city = filter.getAttribute('data-place-filter');
      var selected = filter.value;
      var cards = document.querySelectorAll('[data-place-card][data-city="' + city + '"]');
      var visible = 0;
      cards.forEach(function(card) {
        var matches = selected === 'all' || card.getAttribute('data-category') === selected;
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      var empty = document.querySelector('[data-filter-empty="' + city + '"]');
      if (empty) empty.hidden = visible > 0;
    });
  });

  document.querySelectorAll('[data-video-id]').forEach(function(facade) {
    var button = facade.querySelector('button');
    if (!button) return;
    button.addEventListener('click', function() {
      var id = facade.getAttribute('data-video-id');
      if (!/^[A-Za-z0-9_-]{11}$/.test(id || '')) {
        console.error('Video embed is missing a valid YouTube ID.');
        return;
      }
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
      iframe.title = facade.getAttribute('data-video-title') || 'Video';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      facade.replaceChildren(iframe);
    });
  });

  document.querySelectorAll('[data-job-card][data-expiry-date]').forEach(function(card) {
    var expiry = card.getAttribute('data-expiry-date');
    if (expiry && /^\d{4}-\d{2}-\d{2}$/.test(expiry) && expiry < new Date().toISOString().slice(0, 10)) {
      card.hidden = true;
    }
  });

  document.querySelectorAll('[data-job-list]').forEach(function(list) {
    var cards = list.querySelectorAll('[data-job-card]');
    var empty = list.querySelector('[data-no-current-jobs]');
    if (empty) {
      empty.hidden = Array.prototype.some.call(cards, function(card) {
        return !card.hidden;
      });
    }
  });
});
