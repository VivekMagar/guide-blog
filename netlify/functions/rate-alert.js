'use strict';

const crypto = require('crypto');
const { subscribeToButtondown } = require('./_shared/newsletter-provider');
const { getAlertStore, getCurrentRate } = require('./_shared/rate-alerts');

function reply(statusCode, message) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify({ message })
  };
}

exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return {
      ...reply(405, 'Method not allowed.'),
      headers: { 'Content-Type': 'application/json', Allow: 'POST', 'Cache-Control': 'no-store' }
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (error) {
    return reply(400, 'Invalid request body.');
  }

  if (payload.companyWebsite) {
    console.warn('Rate alert honeypot submitted.');
    return reply(202, 'If the details are valid, the alert request will be processed.');
  }

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const target = Number(payload.targetRate);
  const language = payload.lang === 'ne' ? 'ne' : payload.lang === 'en' ? 'en' : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !Number.isFinite(target) || target <= 0 || target > 10000 ||
      !language || payload.consent !== true) {
    return reply(400, 'Provide a valid email address, target rate, language, and consent.');
  }
  if (!process.env.BUTTONDOWN_API_KEY) {
    console.error('BUTTONDOWN_API_KEY is not configured.');
    return reply(503, 'Rate alerts are not configured.');
  }

  try {
    const currentRate = await getCurrentRate();
    const tag = 'rate-target-' + target.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
    await subscribeToButtondown(email, language, ['rate-alert', tag]);
    const key = 'alert-' + crypto.createHash('sha256').update(email + ':' + target).digest('hex');
    const store = getAlertStore();
    await store.set(key, JSON.stringify({
      email,
      language,
      target,
      lastRate: currentRate,
      alerted: currentRate >= target
    }));
    return reply(202, 'Rate alert saved.');
  } catch (error) {
    console.error('Rate alert signup failed:', error.status || error.message);
    return reply(502, 'The rate alert could not be saved.');
  }
};
