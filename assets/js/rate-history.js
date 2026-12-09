'use strict';

(function() {
  var svgNamespace = 'http://www.w3.org/2000/svg';
  var historyPromise = fetch('/data/rate-history.json')
    .then(function(response) {
      if (!response.ok) throw new Error('Unable to load daily rate history.');
      return response.json();
    })
    .then(function(points) {
      if (!Array.isArray(points)) throw new Error('Daily rate history must be a JSON array.');
      return points;
    })
    .catch(function(error) {
      console.error('Unable to load daily rate history:', error);
      return [];
    });

  function element(name, attributes, text) {
    var node = document.createElementNS(svgNamespace, name);
    Object.keys(attributes || {}).forEach(function(key) {
      node.setAttribute(key, attributes[key]);
    });
    if (text) node.textContent = text;
    return node;
  }

  function combineHistory(existing, daily) {
    var byDate = new Map();
    (existing || []).concat(daily || []).forEach(function(point) {
      if (point && /^\d{4}-\d{2}-\d{2}$/.test(point.date) &&
          typeof point.rate === 'number' && Number.isFinite(point.rate)) {
        byDate.set(point.date, point);
      }
    });
    return Array.from(byDate.values()).sort(function(a, b) {
      return a.date.localeCompare(b.date);
    });
  }

  function renderChart(history) {
    var svg = document.getElementById('rate-chart');
    var summary = document.getElementById('rate-chart-summary');
    if (!svg || !summary) return;

    var period = typeof currentPeriod === 'number' ? currentPeriod : 30;
    var subset = history.slice(-period);
    if (!subset.length) {
      summary.textContent = document.documentElement.lang === 'ne'
        ? 'विनिमय दर इतिहास अहिले उपलब्ध छैन।'
        : 'Rate history is not available right now.';
      return;
    }

    var rates = subset.map(function(point) { return point.rate; });
    var minimum = Math.min.apply(Math, rates);
    var maximum = Math.max.apply(Math, rates);
    var todayRate = typeof rateData !== 'undefined' && rateData
      ? rateData.currentRate
      : subset[subset.length - 1].rate;
    var isNepali = document.documentElement.lang === 'ne';
    var formatter = new Intl.NumberFormat(isNepali ? 'ne-NP' : 'en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    var periodLabel = period === 30 ? (isNepali ? '३० दिन' : '30-day') : period + (isNepali ? ' दिन' : '-day');
    var summaryText = isNepali
      ? periodLabel + ' सारांश: न्यूनतम ' + formatter.format(minimum) + ' NPR, अधिकतम ' + formatter.format(maximum) + ' NPR, आज ' + formatter.format(todayRate) + ' NPR।'
      : periodLabel + ' summary: minimum ' + formatter.format(minimum) + ' NPR, maximum ' + formatter.format(maximum) + ' NPR, today ' + formatter.format(todayRate) + ' NPR.';
    summary.textContent = summaryText;
    svg.setAttribute('aria-label', summaryText);
    svg.replaceChildren();

    var title = element('title', { id: 'rate-chart-title' },
      isNepali ? 'RON देखि NPR सम्मको विनिमय दर इतिहास' : 'RON to NPR exchange rate history');
    var description = element('desc', { id: 'rate-chart-description' }, summaryText);
    svg.appendChild(title);
    svg.appendChild(description);

    var width = 640;
    var height = 220;
    var left = 54;
    var right = 12;
    var top = 14;
    var bottom = 30;
    var plotWidth = width - left - right;
    var plotHeight = height - top - bottom;
    var spread = maximum - minimum || Math.max(maximum * 0.02, 0.01);
    var chartMin = minimum - spread * 0.08;
    var chartMax = maximum + spread * 0.08;
    var textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
    var gridColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim();
    var lineColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

    [0, 1, 2, 3].forEach(function(index) {
      var y = top + (plotHeight * index / 3);
      var value = chartMax - ((chartMax - chartMin) * index / 3);
      svg.appendChild(element('line', {
        x1: left,
        y1: y,
        x2: width - right,
        y2: y,
        stroke: gridColor,
        'stroke-width': 1
      }));
      svg.appendChild(element('text', {
        x: left - 8,
        y: y + 4,
        fill: textColor,
        'font-size': 11,
        'text-anchor': 'end'
      }, formatter.format(value)));
    });

    var coordinates = subset.map(function(point, index) {
      var x = left + (subset.length === 1 ? plotWidth / 2 : plotWidth * index / (subset.length - 1));
      var y = top + ((chartMax - point.rate) / (chartMax - chartMin)) * plotHeight;
      return { x: x, y: y };
    });
    var pathData = coordinates.map(function(point, index) {
      return (index === 0 ? 'M' : 'L') + point.x.toFixed(2) + ' ' + point.y.toFixed(2);
    }).join(' ');
    svg.appendChild(element('path', {
      d: pathData,
      fill: 'none',
      stroke: lineColor,
      'stroke-width': 3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }));

    if (coordinates.length) {
      var latest = coordinates[coordinates.length - 1];
      svg.appendChild(element('circle', {
        cx: latest.x,
        cy: latest.y,
        r: 4,
        fill: lineColor
      }));
    }
    var locale = isNepali ? 'ne-NP' : 'en-GB';
    var firstDate = new Date(subset[0].date + 'T00:00:00');
    var lastDate = new Date(subset[subset.length - 1].date + 'T00:00:00');
    svg.appendChild(element('text', {
      x: left,
      y: height - 5,
      fill: textColor,
      'font-size': 11
    }, firstDate.toLocaleDateString(locale, { month: 'short', day: 'numeric' })));
    svg.appendChild(element('text', {
      x: width - right,
      y: height - 5,
      fill: textColor,
      'font-size': 11,
      'text-anchor': 'end'
    }, lastDate.toLocaleDateString(locale, { month: 'short', day: 'numeric' })));
  }

  window.buildRateHistoryChart = function(existingHistory) {
    return historyPromise.then(function(dailyHistory) {
      renderChart(combineHistory(existingHistory, dailyHistory));
    });
  };
})();
