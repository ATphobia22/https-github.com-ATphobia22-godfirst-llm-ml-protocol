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

test('calls the live health endpoint and returns its typed response', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input: string | URL | Request) => {
    assert.equal(new URL(String(input)).pathname, '/health');
    return new Response(JSON.stringify({ status: 'ok', protocol: 'G1P', version: '1.0.0' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  try {
    const result = await getHealth('https://api.example.org');
    assert.equal(result.status, 'ok');
    assert.equal(result.version, '1.0.0');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('posts text to the policy endpoint and returns its decision', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    assert.equal(new URL(String(input)).pathname, '/g1p/check');
    assert.equal(init?.method, 'POST');
    assert.deepEqual(JSON.parse(String(init?.body)), { text: 'hello' });
    return new Response(JSON.stringify({ allowed: true, decision: 'allow' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  try {
    const result = await checkText('https://api.example.org', 'hello');
    assert.equal(result.allowed, true);
    assert.equal(result.decision, 'allow');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
