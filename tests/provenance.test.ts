import test from 'node:test';
import assert from 'node:assert/strict';
import { createReleaseManifest } from '../src/lib/provenance.ts';

test('creates deterministic SHA-256 release evidence for every supplied artifact', () => {
  const manifest = createReleaseManifest({
    commit: 'abc123',
    generatedAt: '2026-12-23T00:00:00.000Z',
    artifacts: [
      { path: 'g1p_guardrail.v', content: 'module guardrail; endmodule' },
      { path: 'g1p_guardrail_tb.v', content: 'module tb; endmodule' },
    ],
  });
  assert.equal(manifest.schemaVersion, '1.0');
  assert.equal(manifest.commit, 'abc123');
  assert.equal(manifest.artifacts.length, 2);
  assert.equal(manifest.artifacts[0].sha256.length, 64);
  assert.notEqual(manifest.artifacts[0].sha256, manifest.artifacts[1].sha256);
  assert.equal(manifest.signatureStatus, 'unsigned-local-manifest');
});

test('rejects empty artifact sets and invalid repository revisions', () => {
  assert.throws(() => createReleaseManifest({ commit: 'abc123', artifacts: [] }), /At least one artifact/);
  assert.throws(() => createReleaseManifest({ commit: '', artifacts: [{ path: 'x', content: 'y' }] }), /Commit identifier/);
});
