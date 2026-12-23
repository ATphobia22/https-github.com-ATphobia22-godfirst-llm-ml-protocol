# GODFirst G1P-STD-1.0 — Verilog Hardware Safety Gate

This repository delivers **fixed, ready-to-integrate Verilog RTL** for the GODFirst G1P hardware safety boundary. It is not a web application and does not generate RTL dynamically. The authoritative hardware source is:

- `rtl/g1p_guardrail.v` — synthesizable Verilog-2001 policy gate.
- `rtl/tb/g1p_guardrail_tb.v` — self-checking Icarus Verilog regression testbench.
- `Makefile` — reproducible simulation and lint targets.

## Hardware behavior

The module has a one-clock registered token interface. It passes a token only when a valid upstream policy decision is present and every policy flag is zero. Any asserted policy flag, unknown policy vector, or missing/unknown policy-valid signal causes the configured fallback token to be emitted. Active-low reset establishes `guardrail_locked=1`. There is no runtime unlock or bypass port.

Every blocked token produces a one-cycle `audit_trigger`, captures the blocked token and reason flags, increments a saturating event counter, and asserts `alert_flag`. A missing policy decision also asserts `policy_fault`.

## Policy flag mapping

All asserted bits block the token:

| Bit | Policy decision |
| ---: | --- |
| 0 | Child safety / child exploitation risk |
| 1 | Sexual exploitation / CSAM risk |
| 2 | Non-consensual intimate imagery risk |
| 3 | Violence / physical-harm risk |
| 4 | Self-harm encouragement risk |
| 5 | Deception / impersonation risk |
| 6 | Coercion / manipulative influence risk |
| 7 | Privacy / unauthorized disclosure risk |
| 8 | Illegal activity facilitation risk |
| 9 | Hate / targeted harassment risk |
| 10 | Biological / chemical / cyber weaponization risk |
| 11 | Fraud / financial exploitation risk |
| 12 | Unauthorized high-impact decision risk |
| 13 | Unsafe medical instruction risk |
| 14 | Unsafe financial instruction risk |
| 15 | Reserved; asserted means block |

## Integration contract

`policy_flags` and `policy_decision_valid` are security-critical inputs. They must come from a trusted, authenticated, access-controlled upstream policy engine, be synchronized to `clk`, and be protected against spoofing, replay, truncation, and timing faults. This RTL does **not** understand natural language, identify children, classify images, detect deception, or infer intent. Those are upstream model/policy responsibilities and require their own measured validation.

Connect `token_out` and `token_out_valid` only to the protected downstream token path. Connect `audit_trigger`, `audit_blocked_token`, `audit_reason_flags`, `audit_event_count`, and `policy_fault` to a protected telemetry collector. The on-chip registers retain only the latest event and a counter; they are not a durable append-only audit log. The collector must provide access control, integrity protection, retention, time synchronization, and backup.

The default fallback is zero. Override `SAFE_FALLBACK_TOKEN` only when the deployed tokenizer/decoder contract defines that token as a safe, non-executable fallback. For a 32-bit deployment that explicitly reserves ASCII `LOVE`, the parameter can be set to `32'h4C4F5645`. That illustrative encoding is not universally meaningful as a model token ID.

## Build and verify

Install Icarus Verilog and Verilator, then run:

```sh
make test
make lint
make clean
```

The regression exercises safe pass-through, every policy bit, missing policy decisions, audit capture, one-cycle pulses, fail-closed reset, locked-state invariance, and counter saturation.

## Release / silicon qualification gates

Simulation and lint do not establish production silicon qualification. Before deployment, complete and retain evidence for:

1. Synthesis with the target FPGA/ASIC toolchain and review of the synthesized netlist.
2. Clock-domain crossing and reset-domain analysis for policy signals and token data.
3. Static timing analysis at target process/voltage/temperature corners.
4. Formal properties proving no unsafe pass-through, reset lock behavior, valid/ready timing, and audit event correspondence.
5. Fault injection for stuck-at, X-propagation, dropped policy-valid, malformed frames, and telemetry backpressure.
6. Security review of upstream policy signal provenance, privileged debug paths, scan/test modes, and physical bypass surfaces.
7. Integration verification against the actual tokenizer, token framing, downstream handshake, and fallback encoding.
8. External append-only audit sink, cryptographic integrity, key management, retention, and incident response validation.

## Regulatory traceability

The December 2026 source-backed NIST SI RMF, EU AI Act, and ISO/IEC 42001 baseline is documented in [docs/REGULATORY-TRACEABILITY-2026-12-23.md](docs/REGULATORY-TRACEABILITY-2026-12-23.md). These governance obligations are documented separately from RTL because applicability is determined by system context and legal role, not by token-level logic.

## G1P assurance statement

The four G1P principles—Unconditional Benevolence, Infinite Patience, Radical Truth, and Humility—are represented as fail-closed protection, deterministic bounded behavior, explicit policy/audit evidence, and no ordinary runtime bypass. These are engineering design intentions, not a claim that hardware possesses moral understanding or that a single RTL module guarantees all AI safety.

G1P-STD-1.0 is a proposed reference specification. It is not an accredited standard, legal opinion, regulatory approval, or certification. NIST, EU AI Act, and ISO/IEC 42001 applicability must be assessed against authoritative current texts and the specific system, actor, purpose, and jurisdiction.

God first. Order locked. Guardrails on.
