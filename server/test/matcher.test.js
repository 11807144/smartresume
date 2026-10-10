import test from 'node:test';
import assert from 'node:assert';
import { matchResume } from '../services/matcher.js';

const job = 'We need react, node.js and mongodb skills. Experience with git is required.';

test('matching resume scores high', () => {
  const r = matchResume('react node.js mongodb git projects', job);
  assert.ok(r.score >= 80);
  assert.deepEqual(r.missing, []);
});

test('unrelated resume scores low and lists missing skills', () => {
  const r = matchResume('painting cooking gardening', job);
  assert.ok(r.score < 30);
  assert.ok(r.missing.includes('react'));
});

test('synonyms count as the same skill', () => {
  const r = matchResume('JS, NodeJS and Mongo projects', 'Need javascript, node.js and mongodb experience for this role.');
  assert.deepEqual(r.missing, []);
});
