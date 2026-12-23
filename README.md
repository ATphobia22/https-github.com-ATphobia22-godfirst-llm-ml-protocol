# GODFirst G1P-STD-1.0 Reference Implementation

This repository is the engineering reference console for the proposed **G1P-STD-1.0 Unified AI Safety Blueprint**. It integrates the Architecture of Agape, configurable Verilog token-stream interception, a cross-framework conformity matrix, and exportable release evidence.

## Capabilities

- **Guardrails Generator:** configurable 16-, 32-, and 64-bit exact-match denylist RTL, SAFE_ZERO / all-ones / 32-bit LOVE fallback, trusted upstream harm/deception/manipulation flags, fail-closed reset lock, and audit event telemetry.
- **Architecture of Agape:** Unconditional Benevolence, Infinite Patience, Radical Truth, and Humility translated into organizational and engineering controls.
- **Compliance & Blueprint Matrix:** four mandatory G1P tiers with interactive evidence checklist and crosswalks to NIST AI RMF 1.0, the draft NIST SI RMF 2.0, the EU AI Act, and ISO/IEC 42001:2023.
- **Evidence bundle:** downloadable ZIP containing a conformity specification in Markdown and JSON, generated Verilog, and a matching RTL testbench.

## Assurance boundaries

G1P-STD-1.0 is a proposed reference specification, not an accredited or legally adopted standard. Checklist completion is self-assessment, not certification, legal advice, or proof of regulatory compliance.

The RTL implements deterministic exact-value matching and consumes boolean policy decisions from trusted upstream classifiers. It does not semantically detect child harm, deception, or manipulation. The system integrator must authenticate and protect those flags, verify reset/clock and physical integration, run formal verification and timing closure, and export audit events to protected external append-only telemetry. The on-chip blocked-token register retains the latest event and a saturating counter; it is not itself an append-only log.

Framework mappings are implementation crosswalks, not equivalence claims. EU AI Act obligations depend on the use case, actor role, classification, jurisdiction, and current amended transition dates. ISO/IEC 42001 Annex A controls are selected through risk treatment and recorded in a Statement of Applicability; they are not automatically all mandatory. The NIST SI RMF 2.0 is a draft released on 2026-12-09, with comments requested by 2027-02-08.

## Development

Requires Node.js 22+ and Icarus Verilog for the RTL simulation.

```bash
npm install
npm run lint
npm test
npm run verify:rtl
npm run build
npm run dev
```

## Python API integration

Set the public API origin at build time:

```bash
VITE_G1P_API_BASE_URL=https://g1p-api.example.org npm run build
```

Configure the API with the exact deployed console origin:

```bash
G1P_CORS_ORIGINS=https://g1p-console.example.org
```

Do not use wildcard CORS. Do not put credentials in the browser bundle.

## Container deployment

```bash
docker build --build-arg VITE_G1P_API_BASE_URL=https://g1p-api.example.org -t g1p-console:1.0.0 .
docker run --rm -p 8080:8080 g1p-console:1.0.0
```

The Nginx container serves the production Vite build on port 8080 and exposes `/healthz`.

## Authoritative framework references

- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)
- [NIST SI RMF 2.0 draft and comment process](https://www.nist.gov/itl/si-risk-management-framework/si-risk-management-framework-engage)
- [European Commission AI Act implementation timeline](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act)
- [ISO/IEC 42001:2023](https://www.iso.org/standard/42001)
- [Python G1P policy reference implementation](https://github.com/ATphobia22/godfirst-llm-ml-protocol)
