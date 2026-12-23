import test from 'node:test';
import assert from 'node:assert/strict';
import { buildConformitySpec, buildConformityMarkdown, G1P_CONTROLS } from '../src/lib/blueprint.ts';

test('defines four mandatory tiers and maps recognized frameworks without claiming certification', () => {
  const spec = buildConformitySpec({ completedControlIds: [], generatedAt: '2026-12-23T00:00:00.000Z' });
  assert.equal(spec.standard.id, 'G1P-STD-1.0');
  assert.equal(spec.tiers.length, 4);
  assert.ok(spec.controls.some((control) => control.framework === 'NIST AI RMF 1.0'));
  assert.ok(spec.controls.some((control) => control.framework === 'EU AI Act'));
  assert.ok(spec.controls.some((control) => control.framework === 'ISO/IEC 42001:2023'));
  assert.equal(spec.assurance.claimsCertification, false);
  assert.ok(spec.controls.every((control) => typeof control.evidence === 'string' && control.evidence.length > 0));
});

test('records checklist completion and deterministic export metadata', () => {
  const spec = buildConformitySpec({ completedControlIds: ['G1P-T1-01'], generatedAt: '2026-12-23T00:00:00.000Z' });
  const control = spec.controls.find((item) => item.id === 'G1P-T1-01');
  assert.equal(control?.complete, true);
  assert.equal(spec.summary.completed, 1);
  assert.equal(spec.summary.total, G1P_CONTROLS.length);
  assert.match(buildConformityMarkdown(spec), /G1P-STD-1\.0/);
  assert.match(buildConformityMarkdown(spec), /does not constitute legal advice or certification/i);
});

test('rejects unknown checklist identifiers', () => {
  assert.throws(
    () => buildConformitySpec({ completedControlIds: ['NOT-A-CONTROL'], generatedAt: '2026-12-23T00:00:00.000Z' }),
    /Unknown G1P control identifier/,
  );
});
