'use strict';

document.addEventListener('DOMContentLoaded', function() {
  var form = document.getElementById('rate-alert-form');
  if (!form) return;
  form.addEventListener('submit', async function(event) {
    event.preventDefault();
    var email = form.querySelector('[name="email"]');
    var target = form.querySelector('[name="targetRate"]');
    var consent = form.querySelector('[name="consent"]');
    var honeypot = form.querySelector('[name="companyWebsite"]');
    var status = document.getElementById('rate-alert-status');
    var button = form.querySelector('button[type="submit"]');
    var isNepali = document.documentElement.lang === 'ne';

    if (!email.validity.valid || !target.validity.valid || Number(target.value) <= 0 || !consent.checked) {
      status.textContent = isNepali
        ? 'कृपया मान्य इमेल, सकारात्मक लक्ष्य दर र सहमति दिनुहोस्।'
        : 'Enter a valid email and positive target rate, then check the consent box.';
      status.className = 'newsletter-status error';
      return;
    }

    var originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = isNepali ? 'पठाउँदै…' : 'Submitting…';
    status.textContent = '';
    status.className = 'newsletter-status';
    try {
      var response = await fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.value.trim(),
          targetRate: Number(target.value),
          consent: consent.checked,
          lang: document.documentElement.lang,
          companyWebsite: honeypot.value
        })
      });
      if (!response.ok) throw new Error('Rate alert request failed: ' + response.status);
      status.textContent = isNepali
        ? 'दर सूचना अनुरोध सुरक्षित भयो। लक्ष्य दर पुगेपछि इमेल पठाइनेछ।'
        : 'Your rate alert is saved. We will email you when the target is reached.';
      status.className = 'newsletter-status success';
      form.reset();
    } catch (error) {
      console.error(error);
      status.textContent = isNepali
        ? 'दर सूचना सुरक्षित गर्न सकिएन। कृपया पछि फेरि प्रयास गर्नुहोस्।'
        : 'Could not save your rate alert. Please try again later.';
      status.className = 'newsletter-status error';
    } finally {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  });
});
