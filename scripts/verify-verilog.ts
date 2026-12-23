import { mkdirSync, writeFileSync } from 'node:fs';
import { generateVerilog } from '../src/lib/verilog.ts';

const outputDirectory = 'artifacts';
mkdirSync(outputDirectory, { recursive: true });
const rtl = generateVerilog({
  dataWidth: 32,
  fallback: 'zero',
  auditEnabled: true,
  denySignatures: ['DEADBEEF'],
});
writeFileSync(`${outputDirectory}/g1p_guardrail.v`, rtl, { encoding: 'utf8', mode: 0o600 });
