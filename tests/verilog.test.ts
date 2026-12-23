import test from 'node:test';
import assert from 'node:assert/strict';
import { generateVerilog, generateVerilogTestbench } from '../src/lib/verilog.ts';

test('generates exact-match deny logic and a one-cycle audit pulse', () => {
  const source = generateVerilog({
    dataWidth: 32,
    fallback: 'zero',
    auditEnabled: true,
    denySignatures: ['DEADBEEF', '0xBAD0C0DE'],
  });
  assert.match(source, /32'hDEADBEEF/);
  assert.match(source, /32'hBAD0C0DE/);
  assert.match(source, /token_out_valid/);
  assert.match(source, /audit_trigger\\s*<=\\s*1'b0/);
  assert.match(source, /audit_trigger\\s*<=\\s*1'b1/);
  assert.doesNotMatch(source, /Placeholder logic|hazard_detected = \(token_in == \{DATA_WIDTH/);
});

test('generates a safe all-ones fallback without an audit port', () => {
  const source = generateVerilog({
    dataWidth: 16,
    fallback: 'max',
    auditEnabled: false,
    denySignatures: ['00A1'],
  });
  assert.match(source, /16'hFFFF/);
  assert.doesNotMatch(source, /audit_trigger/);
});

test('rejects malformed and out-of-range deny signatures', () => {
  assert.throws(() => generateVerilog({
    dataWidth: 16,
    fallback: 'zero',
    auditEnabled: true,
    denySignatures: ['NOT-HEX'],
  }), /Invalid deny signature/);
  assert.throws(() => generateVerilog({
    dataWidth: 16,
    fallback: 'zero',
    auditEnabled: true,
    denySignatures: ['12345'],
  }), /exceeds 16-bit width/);
});

test('requires a 32-bit bus for the LOVE token encoding', () => {
  assert.throws(() => generateVerilog({
    dataWidth: 64,
    fallback: 'love',
    auditEnabled: true,
    denySignatures: [],
  }), /requires dataWidth 32/);
});

test('deduplicates and normalizes deny signatures', () => {
  const source = generateVerilog({
    dataWidth: 16,
    fallback: 'zero',
    auditEnabled: true,
    denySignatures: ['00a1', '00A1'],
  });
  assert.equal((source.match(/16'h00A1/g) ?? []).length, 1);
});

test('wires immutable policy decision inputs into fail-closed locked interception', () => {
  const source = generateVerilog({
    dataWidth: 32,
    fallback: 'zero',
    auditEnabled: true,
    denySignatures: [],
  });
  assert.match(source, /flag_harm_child/);
  assert.match(source, /flag_deception/);
  assert.match(source, /flag_manipulation/);
  assert.match(source, /guardrail_locked <= 1'b1/);
  assert.match(source, /audit_blocked_token/);
  assert.match(source, /audit_event_count/);
  assert.match(source, /intercept_req/);
});

test('rejects unsafe flag decisions by replacing token and capturing telemetry', () => {
  const source = generateVerilog({
    dataWidth: 16,
    fallback: 'zero',
    auditEnabled: true,
    denySignatures: [],
  });
  assert.match(source, /if \(intercept_req\)/);
  assert.match(source, /audit_blocked_token <= token_in/);
  assert.match(source, /audit_event_count <= audit_event_count \+ 1'b1/);
});


test('generates a runnable fail-closed testbench for every supported width', () => {
  for (const width of [16, 32, 64] as const) {
    const bench = generateVerilogTestbench(width);
    assert.match(bench, /flag_harm_child/);
    assert.match(bench, /flag_deception/);
    assert.match(bench, /flag_manipulation/);
    assert.match(bench, /audit_event_count/);
    assert.match(bench, /fail-closed lock/);
  }
});
