import test from 'node:test';
import assert from 'node:assert/strict';
import { checkText, getHealth } from '../src/lib/g1pApi.ts';

test('requires an explicit API base URL', async () => {
  await assert.rejects(async () => getHealth(''), /Set VITE_G1P_API_BASE_URL/);
});

test('rejects credentials and non-HTTP API URLs', async () => {
  await assert.rejects(async () => getHealth('ftp://example.org'), /HTTP or HTTPS/);
  await assert.rejects(async () => getHealth('https://user:secret@example.org'), /Credentials/);
});

test('rejects empty safety-check input before network access', async () => {
  assert.throws(() => checkText('https://api.example.org', '  '), /Enter text/);
});
