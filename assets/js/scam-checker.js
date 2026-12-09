'use strict';

document.addEventListener('DOMContentLoaded', function() {
  var form = document.getElementById('scam-checker-form');
  if (!form) return;

  var steps = Array.from(form.querySelectorAll('[data-scam-step]'));
  var progress = document.getElementById('scam-checker-progress');
  var status = document.getElementById('scam-checker-status');
  var result = document.getElementById('scam-checker-result');
  var currentStep = 0;
  var isNepali = document.documentElement.lang === 'ne';
  var labels = isNepali ? {
    progress: function(step) { return 'चरण ' + new Intl.NumberFormat('ne-NP').format(step) + ' / ६'; },
    required: 'अर्को चरणमा जान एउटा उत्तर छान्नुहोस्।',
    noFlags: 'तपाईंका उत्तरमा ठगीका संकेत भेटिएनन्।',
    flags: 'ठगीका संकेत भेटिए',
    next: 'अब के गर्ने: थप पैसा नदिनुहोस्। DOFE हेल्पलाइन ११४५ वा CIB ०१-४४११५५० मा सम्पर्क गर्नुहोस्।',
    warning: 'यी उत्तरले मात्र कुनै एजेन्सी वास्तविक हो भनेर सुनिश्चित गर्दैन। यो उपकरणले एजेन्सीको सत्यता ग्यारेन्टी गर्न सक्दैन।',
    again: 'फेरि जाँच गर्नुहोस्',
    reasons: [
      'लट नम्बर प्राप्त भएको छैन वा dofe.gov.np मा प्रमाणित गरिएको छैन।',
      'म्यानपावर एजेन्सीको इजाजतपत्र पुष्टि गरिएको छैन।',
      'अग्रिम नगद मागिएको छ।',
      'बैंक ट्रान्सफर र आधिकारिक रसिद दुवै छैनन्।',
      'मागिएको कुल रकम यस साइटमा उल्लेख गरिएको रु. २,००,००० देखि रु. ३,५०,००० को दायराभित्र छैन।',
      'लिखित रोजगारदाता-प्रायोजित वर्क परमिट छैन।'
    ]
  } : {
    progress: function(step) { return 'Step ' + step + ' of 6'; },
    required: 'Choose an answer before continuing.',
    noFlags: 'No red flags found in these answers.',
    flags: 'Red flags found',
    next: 'What to do next: Do not pay more money. Contact the DOFE helpline at 1145 or the CIB at 01-4411550.',
    warning: 'These answers cannot guarantee that an agency is genuine. This tool cannot verify an agency.',
    again: 'Check again',
    reasons: [
      'You do not have an LT number or have not verified it on dofe.gov.np.',
      'The manpower agency license has not been confirmed.',
      'Someone is asking for advance cash.',
      'Payment is not being made by bank transfer with an official receipt.',
      'The total demanded is outside the NPR 2,00,000 to NPR 3,50,000 range stated on this site.',
      'You do not have a written employer-sponsored work permit.'
    ]
  };

  function showStep(index) {
    steps.forEach(function(step, stepIndex) {
      step.hidden = stepIndex !== index;
    });
    progress.textContent = labels.progress(index + 1);
    status.textContent = '';
    steps[index].querySelector('input').focus({ preventScroll: true });
    steps[index].scrollIntoView({ block: 'center' });
  }

  function showResult() {
    var answers = steps.map(function(step) {
      return step.querySelector('input:checked').value === 'yes';
    });
    var flagged = [
      !answers[0],
      !answers[1],
      answers[2],
      !answers[3],
      !answers[4],
      !answers[5]
    ];
    var heading = document.createElement('h4');
    var list = document.createElement('ul');
    var next = document.createElement('p');
    var warning = document.createElement('p');
    var again = document.createElement('button');

    heading.textContent = flagged.some(Boolean) ? labels.flags : labels.noFlags;
    flagged.forEach(function(hasFlag, index) {
      if (!hasFlag) return;
      var item = document.createElement('li');
      item.textContent = labels.reasons[index];
      list.appendChild(item);
    });
    next.textContent = flagged.some(Boolean) ? labels.next : labels.warning;
    warning.textContent = labels.warning;
    again.type = 'button';
    again.className = 'btn btn-secondary';
    again.textContent = labels.again;
    again.addEventListener('click', function() {
      form.reset();
      result.hidden = true;
      form.hidden = false;
      currentStep = 0;
      showStep(currentStep);
    });

    result.replaceChildren(heading);
    if (flagged.some(Boolean)) result.appendChild(list);
    result.appendChild(next);
    if (flagged.some(Boolean)) result.appendChild(warning);
    result.appendChild(again);
    form.hidden = true;
    result.hidden = false;
    result.focus();
  }

  form.addEventListener('click', function(event) {
    var button = event.target.closest('[data-scam-action]');
    if (!button) return;

    if (button.dataset.scamAction === 'back') {
      currentStep = Math.max(0, currentStep - 1);
      showStep(currentStep);
      return;
    }

    if (!steps[currentStep].querySelector('input:checked')) {
      status.textContent = labels.required;
      return;
    }

    if (currentStep === steps.length - 1) {
      showResult();
      return;
    }

    currentStep += 1;
    showStep(currentStep);
  });

  showStep(currentStep);
});
