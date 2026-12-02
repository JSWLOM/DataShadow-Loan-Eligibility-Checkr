import assert from 'node:assert/strict';
import {
  ageBand, incomeBand, dtiBand, creditBand, regionCode, emi, assess,
} from '../src/engine/index.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok  ', name); };
const NOW = new Date('2026-12-02');

const SAMPLE = {
  name: 'Asha Verma', pan: 'ABCDE1234F', aadhaar: '2345 6789 0123', phone: '9876543210',
  email: 'asha.verma@example.com', dob: '2000-03-14', monthlyIncome: '70000', existingEmi: '12000',
  creditScore: '742', employer: 'Acme Pvt Ltd', employmentType: 'salaried', city: 'Jaipur',
  loanAmount: '500000', tenureMonths: '36',
};

test('age bands, including birthday boundaries', () => {
  assert.equal(ageBand('2000-03-14', NOW), '25-29');
  assert.equal(ageBand('2010-01-01', NOW), 'under-18');
  assert.equal(ageBand('2001-12-03', NOW), '18-24'); // turns 25 tomorrow
  assert.equal(ageBand('2001-12-02', NOW), '25-29'); // turns 25 today
  assert.equal(ageBand('not a date', NOW), null);
});

test('income, dti and credit bands (lower edge belongs to the higher band)', () => {
  assert.equal(incomeBand(24999), '<25k');
  assert.equal(incomeBand(25000), '25-50k');
  assert.equal(incomeBand(70000), '50-75k');
  assert.equal(incomeBand(200000), '2L+');
  assert.equal(dtiBand(0.0999), '<10%');
  assert.equal(dtiBand(0.1), '10-20%');
  assert.equal(dtiBand(0.4), '40%+');
  assert.equal(creditBand(699), '650-700');
  assert.equal(creditBand(700), '700-750');
  assert.equal(creditBand(800), '800+');
});

test('region code generalises city, unknown becomes OTHER', () => {
  assert.equal(regionCode('  jaipur '), 'RJ');
  assert.equal(regionCode('Atlantis'), 'OTHER');
});

test('EMI formula', () => {
  assert.equal(Math.round(emi(500000, 12, 36)), 16607);
  assert.equal(emi(120000, 0, 12), 10000);
});

test('on-device assessment for the sample profile', () => {
  const a = assess(SAMPLE);
  assert.equal(a.proposedEmi, 16607);
  assert.ok(Math.abs(a.foir - 0.409) < 0.002);
  assert.equal(a.verdict, 'likely eligible');
  assert.ok(a.riskScore > 0.4 && a.riskScore < 0.42);
  assert.equal(assess({ ...SAMPLE, creditScore: '' }), null);
});

console.log(`\n${passed} tests passed`);