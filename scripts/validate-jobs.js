'use strict';

const fs = require('node:fs');
const path = require('node:path');

const file = path.join(__dirname, '..', 'data', 'jobs.json');
let jobs;

try {
  jobs = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`Unable to read valid JSON from ${file}: ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(jobs)) {
  console.error('data/jobs.json must contain a JSON array.');
  process.exit(1);
}

const violations = [];
const asksWorkersToPay = /(?:worker|applicant|candidate|job seeker|lucr[aă]tor|angajat|candidat|कामदार|उम्मेदवार|आवेदक).{0,80}(?:pay|fee|commission|deposit|charge|pl[aă]t(?:i|e[șs]ti)|tax[aă]|comision|depozit|शुल्क|तिर्नु|भुक्तानी)|(?:pay|fee|commission|deposit|charge|pl[aă]t(?:i|e[șs]ti)|tax[aă]|comision|depozit|शुल्क|तिर्नु|भुक्तानी).{0,80}(?:worker|applicant|candidate|job seeker|lucr[aă]tor|angajat|candidat|कामदार|उम्मेदवार|आवेदक)|\bpay\b.{0,60}\b(?:fee|commission|deposit|charge)\b|\b(?:fee|commission|deposit|charge)\b.{0,60}\bto apply\b|(?:tax[aă]|comision|depozit).{0,60}(?:candidat|lucr[aă]tor|angajat)/i;

jobs.forEach((job, index) => {
  const label = job && (job.id || job.title) ? `${job.id || job.title}` : `listing ${index + 1}`;
  if (!job || typeof job !== 'object' || Array.isArray(job)) {
    violations.push(`${label}: listing must be an object.`);
    return;
  }
  ['id', 'title', 'employer', 'city', 'sector', 'contractType', 'postedDate', 'expiryDate', 'status'].forEach((field) => {
    if (!String(job[field] || '').trim()) {
      violations.push(`${label}: ${field} is required.`);
    }
  });
  if (!job.sourceUrl || !/^https?:\/\//i.test(job.sourceUrl)) {
    violations.push(`${label}: sourceUrl must be an http(s) URL.`);
  }
  if (!String(job.employer || '').trim()) {
    violations.push(`${label}: employer name is required.`);
  }
  const salary = Number(job.grossSalaryRon);
  const isConstruction = /construction|निर्माण/i.test(String(job.sector || ''));
  const minimum = isConstruction ? 4582 : 4325;
  if (!Number.isFinite(salary) || salary < minimum) {
    violations.push(`${label}: grossSalaryRon must be at least ${minimum} RON for ${isConstruction ? 'construction' : 'general'} work.`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(job.postedDate || '')) || !/^\d{4}-\d{2}-\d{2}$/.test(String(job.expiryDate || ''))) {
    violations.push(`${label}: postedDate and expiryDate must use YYYY-MM-DD.`);
  } else if (job.expiryDate < job.postedDate) {
    violations.push(`${label}: expiryDate cannot be earlier than postedDate.`);
  }
  const listingText = Object.keys(job).map((key) => String(job[key] || '')).join(' ');
  if (asksWorkersToPay.test(listingText)) {
    violations.push(`${label}: listing text appears to ask a worker or applicant to pay a fee.`);
  }
});

if (violations.length) {
  console.error(`Job data validation failed:\n- ${violations.join('\n- ')}`);
  process.exit(1);
}

console.log(`Validated ${jobs.length} job listing(s).`);
