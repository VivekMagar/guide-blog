'use strict';

const API_URL = 'https://api.buttondown.com/v1/subscribers';

async function subscribeToButtondown(email, language) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Token ' + process.env.BUTTONDOWN_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email,
      type: 'regular',
      tags: [language]
    })
  });

  if (!response.ok) {
    const error = new Error('Newsletter provider rejected the subscription.');
    error.status = response.status;
    throw error;
  }
}

module.exports = { subscribeToButtondown };
