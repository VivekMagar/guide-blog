'use strict';

const crypto = require('crypto');
const { getAlertStore, getCurrentRate } = require('./_shared/rate-alerts');

exports.config = { schedule: '@daily' };

async function sendAlert(alert, currentRate) {
  if (!process.env.RESEND_API_KEY || !process.env.RATE_ALERT_FROM_EMAIL || !process.env.RATE_ALERT_SIGNING_SECRET) {
    throw new Error('RESEND_API_KEY, RATE_ALERT_FROM_EMAIL, and RATE_ALERT_SIGNING_SECRET must be configured.');
  }
  const baseUrl = process.env.SITE_URL || process.env.URL;
  if (!baseUrl) throw new Error('SITE_URL must be configured.');

  const isNepali = alert.language === 'ne';
  const tokenPayload = Buffer.from(JSON.stringify({
    email: alert.email,
    target: alert.target,
    language: alert.language
  })).toString('base64url');
  const signature = crypto.createHmac('sha256', process.env.RATE_ALERT_SIGNING_SECRET).update(tokenPayload).digest('base64url');
  const unsubscribeUrl = baseUrl.replace(/\/$/, '') + '/.netlify/functions/unsubscribe-rate-alert?token=' +
    encodeURIComponent(tokenPayload + '.' + signature);
  const subject = isNepali
    ? 'RON बाट NPR विनिमय दर तपाईंको लक्ष्यमा पुग्यो'
    : 'Your RON to NPR rate target has been reached';
  const message = isNepali
    ? 'हालको सन्दर्भ दरमा १ RON = ' + currentRate.toFixed(4) + ' NPR छ। तपाईंको लक्ष्य ' + alert.target + ' NPR थियो। पैसा पठाउनुअघि प्रदायकको दर र शुल्क जाँच गर्नुहोस्।'
    : 'The current reference rate is 1 RON = ' + currentRate.toFixed(4) + ' NPR. Your target was ' + alert.target + ' NPR. Check the provider rate and fees before sending money.';
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: process.env.RATE_ALERT_FROM_EMAIL,
      to: [alert.email],
      subject,
      text: message + '\n\n' +
        (isNepali ? 'पैसा पठाउने तुलना हेर्नुहोस्: ' : 'Compare money transfer options: ') +
        baseUrl + (isNepali ? '/ne/send-money/' : '/send-money/') + '\n\n' +
        (isNepali ? 'दर सूचना बन्द गर्नुहोस्: ' : 'Unsubscribe from rate alerts: ') + unsubscribeUrl
    })
  });
  if (!response.ok) throw new Error('Resend rejected an alert email: ' + response.status);
}

exports.handler = async function() {
  const rate = await getCurrentRate();
  const store = getAlertStore();
  const result = await store.list({ prefix: 'alert-', paginate: true });
  let sent = 0;
  let failures = 0;

  for (const item of result.blobs) {
    const alert = await store.get(item.key, { type: 'json' });
    if (!alert || typeof alert.target !== 'number' || typeof alert.lastRate !== 'number') continue;

    const crossedUp = alert.lastRate < alert.target && rate >= alert.target && !alert.alerted;
    if (crossedUp) {
      try {
        await sendAlert(alert, rate);
      } catch (error) {
        failures += 1;
        console.error('Rate alert email failed for record:', item.key, error.message);
        continue;
      }
      alert.alerted = true;
      alert.lastAlertedAt = new Date().toISOString();
      sent += 1;
    } else if (rate < alert.target) {
      alert.alerted = false;
    }

    alert.lastRate = rate;
    await store.set(item.key, JSON.stringify(alert));
  }

  console.log('Rate alert check completed; alerts sent:', sent);
  if (failures) throw new Error('Some rate alert emails failed; they will be retried on the next scheduled run.');
  return { statusCode: 200, body: JSON.stringify({ checkedRate: rate, alertsSent: sent }) };
};
