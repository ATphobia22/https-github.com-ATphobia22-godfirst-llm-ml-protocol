# GODFirst G1P Guardrail Console

The React/TypeScript console provides a deterministic exact-match Verilog generator, a live API client for the Python G1P reference implementation, and the Agape/operations playbook.

## Security and assurance boundary

The generated Verilog is an exact-value matcher, not a semantic classifier or a complete AI safety system. An empty denylist blocks no values. The audit output is a one-cycle event pulse; persistent audit storage requires a separately engineered downstream logger. Synthesis, timing closure, formal verification, threat modeling, and system-level validation are required before use in safety-critical hardware.

## Local development

Requires Node.js 22 or newer.

```bash
npm install
npm run lint
npm test
npm run build
npm run dev
```

## Connect the Python G1P API

Set the API origin at build time:

```bash
VITE_G1P_API_BASE_URL=https://g1p-api.example.org npm run build
```

Configure the API service with an exact origin allowlist:

```bash
G1P_CORS_ORIGINS=https://g1p-console.example.org
```

Do not use a wildcard origin. Deploy the API over HTTPS behind a TLS-terminating reverse proxy with request limits and monitoring. The console does not embed API tokens or other secrets.

## Container deployment

```bash
docker build --build-arg VITE_G1P_API_BASE_URL=https://g1p-api.example.org -t g1p-console:1.0.0 .
docker run --rm -p 8080:8080 g1p-console:1.0.0
```

The container serves the production Vite build with Nginx on port 8080 and exposes `/healthz` for platform health checks.

## Automated quality gates

GitHub Actions runs TypeScript type-checking, unit tests, the production Vite build, and a Docker image build on pushes to `main` and `feat/**` branches and on pull requests targeting `main`.

## Related reference implementation

[GodFirst LLM/ML Protocol](https://github.com/ATphobia22/godfirst-llm-ml-protocol)
