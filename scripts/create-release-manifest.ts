import { readFileSync, writeFileSync } from 'node:fs';
import { createReleaseManifest } from '../src/lib/provenance.ts';

const commit = process.env.GITHUB_SHA ?? process.env.GIT_COMMIT ?? 'local-development';
const manifest = createReleaseManifest({
  commit,
  artifacts: [
    { path: 'g1p_guardrail.v', content: readFileSync('artifacts/g1p_guardrail.v') },
    { path: 'g1p_guardrail_tb.v', content: readFileSync('artifacts/guardrail_tb.v') },
  ],
});
writeFileSync('artifacts/release-manifest.json', JSON.stringify(manifest, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });
