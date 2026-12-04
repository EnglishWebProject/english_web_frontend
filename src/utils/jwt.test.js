import assert from 'node:assert/strict';
import test from 'node:test';
import { getJwtExpirationMs } from './jwt.js';

function makeToken(payload) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `header.${encodedPayload}.signature`;
}

test('reads the JWT expiry timestamp in milliseconds', () => {
  assert.equal(getJwtExpirationMs(makeToken({ exp: 1_800_000_000 })), 1_800_000_000_000);
});

test('returns null for malformed tokens or tokens without an expiry', () => {
  assert.equal(getJwtExpirationMs('not-a-jwt'), null);
  assert.equal(getJwtExpirationMs(makeToken({ userId: 1 })), null);
});
