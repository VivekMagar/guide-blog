'use strict';

const crypto = require('crypto');
const { getAlertStore } = require('./_shared/rate-alerts');

exports.handler = async function(event) {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers: { Allow: 'GET' }, body: 'Method not allowed.' };
  }
  if (!process.env.RATE_ALERT_SIGNING_SECRET) {
    console.error('RATE_ALERT_SIGNING_SECRET is not configured.');
    return { statusCode: 503, body: 'Rate alert management is unavailable.' };
  }

  const token = event.queryStringParameters && event.queryStringParameters.token;
  const parts = typeof token === 'string' ? token.split('.') : [];
  if (parts.length !== 2) return { statusCode: 400, body: 'Invalid unsubscribe link.' };

  const expected = crypto.createHmac('sha256', process.env.RATE_ALERT_SIGNING_SECRET)
    .update(parts[0]).digest('base64url');
  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(parts[1]);
  if (expectedBuffer.length !== suppliedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, suppliedBuffer)) {
    return { statusCode: 400, body: 'Invalid unsubscribe link.' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
  } catch (error) {
    return { statusCode: 400, body: 'Invalid unsubscribe link.' };
  }
  if (typeof payload.email !== 'string' || typeof payload.target !== 'number' ||
      (payload.language !== 'en' && payload.language !== 'ne')) {
    return { statusCode: 400, body: 'Invalid unsubscribe link.' };
  }

  const key = 'alert-' + crypto.createHash('sha256')
    .update(payload.email + ':' + payload.target).digest('hex');
  await getAlertStore().delete(key);
  const isNepali = payload.language === 'ne';
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    body: isNepali
      ? '<!doctype html><html lang="ne"><meta charset="utf-8"><title>दर सूचना बन्द भयो</title><p>तपाईंको दर सूचना बन्द गरिएको छ।</p><p><a href="/ne/send-money/">साथी रोमानियामा फर्कनुहोस्</a></p></html>'
      : '<!doctype html><html lang="en"><meta charset="utf-8"><title>Rate alert removed</title><p>Your rate alert has been removed.</p><p><a href="/send-money/">Return to Sathi Romania</a></p></html>'
  };
};
