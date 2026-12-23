import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildComplianceMarkdown,
  buildComplianceSpec,
  COMPLIANCE_CONTROLS,
} from '../src/data/complianceData.ts';

test('defines six cross-framework controls linked to the detailed G1P control register', () => {
  assert.equal(COMPLIANCE_CONTROLS.length, 6);
  assert.ok(COMPLIANCE_CONTROLS.every((control) => control.linkedControlIds.length > 0));
  assert.ok(COMPLIANCE_CONTROLS.every((control) => control.mappings['NIST AI RMF'].length > 0));
  assert.ok(COMPLIANCE_CONTROLS.every((control) => control.mappings['EU AI Act'].length > 0));
  assert.ok(COMPLIANCE_CONTROLS.every((control) => control.mappings['ISO/IEC 42001'].length > 0));
});

test('starts with no self-attested controls and calculates readiness from linked evidence controls', () => {
  const empty = buildComplianceSpec({ completedControlIds: [], generatedAt: '2026-12-23T00:00:00.000Z' });
  assert.equal(empty.readinessPct, 0);
  assert.equal(empty.verifiedControls, 0);
  const one = buildComplianceSpec({ completedControlIds: ['G1P-T1-02'], generatedAt: '2026-12-23T00:00:00.000Z' });
  assert.equal(one.controls.find((control) => control.id === 'G1P-01')?.verified, false);
  const group = COMPLIANCE_CONTROLS.find((control) => control.id === 'G1P-05');
  assert.ok(group);
  const complete = buildComplianceSpec({ completedControlIds: group.linkedControlIds, generatedAt: '2026-12-23T00:00:00.000Z' });
  assert.equal(complete.controls.find((control) => control.id === 'G1P-05')?.verified, true);
  assert.equal(complete.readinessPct, Math.round((1 / COMPLIANCE_CONTROLS.length) * 100));
});

test('rejects unknown detailed-control identifiers and exports an explicit assurance boundary', () => {
  assert.throws(
    () => buildComplianceSpec({ completedControlIds: ['NOT-A-CONTROL'] }),
    /Unknown G1P control identifier/,
  );
  const spec = buildComplianceSpec({ completedControlIds: [], generatedAt: '2026-12-23T00:00:00.000Z' });
  const markdown = buildComplianceMarkdown(spec);
  assert.match(markdown, /G1P-STD-1\.0/);
  assert.match(markdown, /not legal advice, regulatory approval, or certification/i);
  assert.match(markdown, /EU AI Act/);
  assert.ok(markdown.includes('\\n'));
  assert.equal(markdown.includes('\\\\n'), false);
});
