import { createHash } from 'node:crypto';

export interface ReleaseArtifactInput {
  path: string;
  content: string | Uint8Array;
}

export interface ReleaseManifestInput {
  commit: string;
  artifacts: ReleaseArtifactInput[];
  generatedAt?: string;
}

export interface ReleaseManifest {
  schemaVersion: '1.0';
  standard: 'G1P-STD-1.0';
  commit: string;
  generatedAt: string;
  signatureStatus: 'unsigned-local-manifest';
  artifacts: Array<{ path: string; algorithm: 'SHA-256'; sha256: string; bytes: number }>;
}

export function createReleaseManifest(input: ReleaseManifestInput): ReleaseManifest {
  if (!input.commit.trim()) throw new Error('Commit identifier is required.');
  if (input.artifacts.length === 0) throw new Error('At least one artifact is required.');
  const paths = new Set<string>();
  const artifacts = input.artifacts.map((artifact) => {
    if (!artifact.path.trim() || artifact.path.startsWith('/') || artifact.path.includes('..')) {
      throw new Error(`Invalid artifact path: ${artifact.path}`);
    }
    if (paths.has(artifact.path)) throw new Error(`Duplicate artifact path: ${artifact.path}`);
    paths.add(artifact.path);
    const bytes = typeof artifact.content === 'string' ? Buffer.from(artifact.content, 'utf8') : Buffer.from(artifact.content);
    return {
      path: artifact.path,
      algorithm: 'SHA-256' as const,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      bytes: bytes.byteLength,
    };
  });
  return {
    schemaVersion: '1.0',
    standard: 'G1P-STD-1.0',
    commit: input.commit,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    signatureStatus: 'unsigned-local-manifest',
    artifacts,
  };
}
