import { mkdirSync, writeFileSync } from 'node:fs';
import { generateVerilog, generateVerilogTestbench } from '../src/lib/verilog.ts';

const outputDirectory = 'artifacts';
mkdirSync(outputDirectory, { recursive: true });
const config = {
  dataWidth: 32 as const,
  fallback: 'love' as const,
  auditEnabled: true,
  denySignatures: ['DEADBEEF'],
};
writeFileSync(`${outputDirectory}/g1p_guardrail.v`, generateVerilog(config), { encoding: 'utf8', mode: 0o600 });
writeFileSync(`${outputDirectory}/guardrail_tb.v`, generateVerilogTestbench(config.dataWidth), { encoding: 'utf8', mode: 0o600 });
