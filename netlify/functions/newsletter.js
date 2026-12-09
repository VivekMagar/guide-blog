'use strict';

const { subscribeToButtondown } = require('./_shared/newsletter-provider');

function response(statusCode, message) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify({ message })
  };
}

exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return {
      ...response(405, 'Method not allowed.'),
      headers: { 'Content-Type': 'application/json', Allow: 'POST', 'Cache-Control': 'no-store' }
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (error) {
    return response(400, 'Invalid request body.');
  }

  if (payload.companyWebsite) {
    console.warn('Newsletter honeypot submitted.');
    return response(202, 'If the address is valid, a confirmation email will be sent.');
  }

  const email = typeof payload.email === 'string' ? payload.email.trim() : '';
  const language = payload.lang === 'ne' ? 'ne' : payload.lang === 'en' ? 'en' : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !language || payload.consent !== true) {
    return response(400, 'Provide a valid email address, language, and consent.');
  }
  if (!process.env.BUTTONDOWN_API_KEY) {
    console.error('BUTTONDOWN_API_KEY is not configured.');
    return response(503, 'Newsletter signup is not configured.');
  }

  try {
    await subscribeToButtondown(email, language);
    return response(202, 'Subscription request accepted.');
  } catch (error) {
    console.error('Buttondown subscription failed:', error.status || error.message);
    return response(502, 'The subscription could not be completed.');
  }
};
