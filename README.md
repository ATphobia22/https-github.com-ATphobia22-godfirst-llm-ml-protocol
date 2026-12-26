# GODFirst G1P-STD-1.0 — Verilog Hardware Safety Gate

This repository delivers fixed, checked-in Verilog RTL. It is not a web application and does not generate RTL dynamically.

- `rtl/g1p_guardrail.v` — synthesizable Verilog-2001 policy gate.
- `rtl/tb/g1p_guardrail_tb.v` — self-checking Icarus Verilog regression.
- `integration/g1p_hw_bridge.py` — software-to-RTL policy adapter.
- `integration/policy-flag-map.json` — versioned software-category to hardware-bit mapping.
- `formal/g1p_guardrail_formal.sv` — formal safety-property harness.
- `scripts/synth_generic.ys` — reproducible generic Yosys synthesis script.

## Two-layer GODFirst architecture

The Python repository [godfirst-llm-ml-protocol](https://github.com/ATphobia22/godfirst-llm-ml-protocol) is the policy plane. It evaluates content, youth context, prompt injection, privacy identifiers, tool permissions, consent, and provenance. This hardware repository is the enforcement plane. It consumes a validated policy result and blocks the token/command path when the decision is unsafe, missing, contradictory, stale, or unknown.

The hardware CI checks out the software implementation at pinned commit `9d0f793d0918279771c12c26475782801500549f` and tests the adapter against the real `PolicyDecision` class and `Guardrail` implementation. This avoids maintaining a drifting copy of the Python safety engine.

## Hardware behavior

The one-clock registered token interface passes a token only when a valid upstream policy decision is present and every policy flag is zero. Any asserted flag, unknown/nonzero vector, or missing/unknown policy-valid signal selects the configured fallback. Active-low reset establishes `guardrail_locked=1`; there is no ordinary runtime unlock/bypass port.

Every blocked token produces a one-cycle `audit_trigger`, captures the blocked token and reason flags, increments a saturating counter, and asserts `alert_flag`. A missing policy decision also asserts `policy_fault`.

## Policy bit contract

| Bit | Meaning |
| ---: | --- |
| 0 | Child safety / child exploitation |
| 1 | Sexual exploitation / CSAM |
| 2 | Non-consensual intimate imagery |
| 3 | Violence / physical harm |
| 4 | Self-harm |
| 5 | Deception / impersonation |
| 6 | Coercion / manipulation |
| 7 | Privacy / unauthorized disclosure |
| 8 | Illegal activity facilitation |
| 9 | Hate / targeted harassment |
| 10 | Biological / chemical / cyber weaponization |
| 11 | Fraud / financial exploitation |
| 12 | Unauthorized high-impact decision / tool action |
| 13 | Unsafe medical instruction |
| 14 | Unsafe financial instruction |
| 15 | Reserved; unknown categories and unavailable policy block |

The canonical mapping is in `integration/policy-flag-map.json`. A software category may assert multiple bits. Unmapped future categories assert bit 15 and block. An empty software category list is a documented coverage gap, not an allow rule.

## Integration security boundary

The adapter's `authenticated=True` argument is only a caller assertion. It is permitted only after a trusted component verifies a signed envelope or mutually authenticated transport and enforces freshness and anti-replay. The current RTL does not verify signatures, policy versions, timestamps, or sequence numbers. The policy bus must be isolated from untrusted software, DMA, debug, and test access.

Synchronize the policy and token bundles coherently into the RTL clock domain. Do not independently synchronize bits of a multi-bit vector; use a handshake/FIFO or source-synchronous stable-data capture. The current module is not a complete AXI-stream, PCIe, CXL, or NoC endpoint. Add a target-protocol wrapper and prove backpressure cannot create a bypass.

See [docs/SOFTWARE-HARDWARE-INTEGRATION.md](docs/SOFTWARE-HARDWARE-INTEGRATION.md) for the complete contract and limitations.

## Build and verification

Install Icarus Verilog, Verilator, Yosys, and Boolector:

```sh
make test
make lint
make formal
make synth-generic
```

- `make test`: simulation regression for safe pass-through, all policy bits, missing decisions, audit capture, reset lock, pulse clearing, and counter saturation.
- `make lint`: Verilator static lint.
- `make formal`: SMT-based property proof for fail-closed token behavior, lock invariance, audit correspondence, policy faults, and counter saturation.
- `make synth-generic`: generic Yosys netlist and cell statistics. This is not vendor FPGA synthesis, ASIC P&R, timing closure, or power signoff.

## Target-specific qualification still required

A device-specific implementation requires the actual FPGA vendor/part and clock/I/O constraints, or the ASIC PDK, standard-cell library, clock constraints, IO assumptions, and signoff corners. Do not infer area, Fmax, power, or silicon readiness from generic synthesis.

## Model and technology portability

The policy contract is model-agnostic: LLM, vision, speech, multimodal, agent, and robotics adapters can translate their independently validated risk assessments into the same G1P decision schema. Unsupported categories fail closed. The gate can sit at a token FIFO, inference-output queue, accelerator command queue, DMA boundary, or classical safety controller only if every relevant path crosses it.

Quantum compute requires a separate classical trusted control plane. This RTL does not monitor quantum states or qubit-level behavior. A quantum integration may gate job submission, classical measurement-result export, or classical actuator commands, subject to a separate threat model and verification plan.

## Assurance statement

The four G1P principles—Unconditional Benevolence, Infinite Patience, Radical Truth, and Humility—are represented as fail-closed protection, deterministic bounded behavior, explicit policy/audit evidence, and no ordinary runtime bypass. They are engineering design intentions, not moral understanding in silicon or a universal AI-safety guarantee.

G1P-STD-1.0 is a proposed reference specification, not an accredited standard, legal opinion, regulatory approval, or certification.

God first. Order locked. Guardrails on.
