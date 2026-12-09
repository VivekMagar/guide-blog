'use strict';

const { getStore } = require('@netlify/blobs');

const RATE_URL = 'https://open.er-api.com/v6/latest/RON';

async function getCurrentRate() {
  const response = await fetch(RATE_URL);
  if (!response.ok) throw new Error('Unable to fetch the latest reference rate.');
  const data = await response.json();
  const rate = data && data.result === 'success' && data.rates && data.rates.NPR;
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    throw new Error('The exchange-rate provider returned an invalid NPR rate.');
  }
  return rate;
}

function getAlertStore() {
  return getStore('sathi-rate-alerts');
}

module.exports = { getAlertStore, getCurrentRate };
