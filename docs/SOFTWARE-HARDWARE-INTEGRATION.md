# G1P software-to-hardware integration contract

## Architecture

The Python G1P package is the policy plane. It evaluates text, youth context, prompt injection, privacy identifiers, tool authorization, consent, high-impact decision controls, and provenance. The Verilog module is the enforcement plane. It does not classify semantic content; it enforces the policy result at a token/command boundary.

The hardware repository pins the software repository commit used for cross-layer compatibility tests. The adapter lives in `integration/g1p_hw_bridge.py`; the canonical mapping is `integration/policy-flag-map.json`. CI checks out the pinned software commit and executes the bridge tests against the real `g1p` package rather than a mock.

## Decision flow

1. A model adapter sends the prompt, response, or tool action to the software G1P API.
2. G1P returns a `PolicyDecision` with `decision`, `allowed`, `policy_version`, and category `flags`.
3. The trusted host-side integration verifies the authenticated envelope/transport, policy version, freshness, and anti-replay sequence before calling `policy_to_hardware(..., authenticated=True)`.
4. The adapter converts recognized categories to the 16-bit RTL vector. Unknown categories set reserved bit 15. A malformed, unauthenticated, or wrong-version decision sets `policy_decision_valid=0`; the RTL then fails closed.
5. The token/data plane drives `token_valid`, `policy_decision_valid`, and `policy_flags` synchronously into the RTL clock domain. The RTL forwards a token only for a valid allow decision with zero flags.
6. Every blocked token emits an audit pulse and reason capture. A protected telemetry collector must export events to durable append-only storage.

## Software category mapping

The mapping is deliberately conservative. A single software category may assert multiple hardware bits. Categories not explicitly mapped are not silently discarded: they set bit 15, which blocks. The mapping file lists empty categories for domains that the current software classifier does not directly classify; empty means unsupported coverage, not safe content.

The adapter also blocks contradictory decisions such as `decision=allow` with `allowed=true` and nonempty flags. `block` and `escalate` are never converted into an allow vector. Policy-version mismatch and malformed values invalidate the frame.

## Security requirements and current boundary

`authenticated=True` is a caller assertion, not cryptographic proof. It is valid only after a separate trusted component verifies a signed decision envelope or mutually authenticated transport and enforces freshness/replay protection. The present RTL has no signature-verification core, key storage, nonce counter, or policy-version register. Therefore the physical policy bus must be protected from untrusted software, DMA, debug, and test access; use an authenticated host-to-device link or add a target-specific crypto/anti-replay front end before deployment.

Synchronize all policy and token signals into the RTL clock domain. Do not independently synchronize bits of a multi-bit vector; use a coherent handshake/FIFO or source-synchronous bundle with stable-data capture. The current RTL is a one-cycle token gate, not a complete AXI-stream/PCIe/CXL/NoC endpoint. Integrators must wrap it with the target protocol's ready/valid and backpressure logic and prove no token can bypass the gate.

## Multi-model and future-technology fit

The contract is model-agnostic because it consumes policy categories rather than vendor-specific model outputs. LLM, vision, speech, multimodal, agent, and robotics adapters must each translate their validated modality-specific risk assessments into the same G1P policy decision schema. Unsupported categories fail closed. The hardware interface can be placed at an accelerator command queue, token DMA boundary, inference output FIFO, or safety controller, provided all relevant data paths cross the gate.

Quantum compute requires a separate classical trusted control plane. This Verilog module does not monitor quantum state, quantum algorithms, or qubit-level behavior. A future quantum deployment may gate job submission, classical measurement-result export, or classical actuator commands, but requires a dedicated threat model, isolation boundary, and verification plan.

## Verification status

`make test` and `make lint` remain RTL simulation/lint gates. `make formal` adds bounded induction/property checking for reset lock, safe pass-through conditions, blocked-token fallback, audit correspondence, policy fault, and counter saturation. `make synth-generic` produces a generic Yosys netlist and statistics; it is not FPGA/ASIC place-and-route or timing closure.

A target-specific synthesis run cannot be honestly completed until the target is named. FPGA requires the vendor/part (for example, AMD/Xilinx Artix-7 `xc7a35t...` or Intel Cyclone 10 `10CL...`) and clock/I/O constraints. ASIC requires the process node/library, PDK and standard-cell libraries, clock constraints, IO assumptions, and signoff corners. No device-specific area, Fmax, power, or silicon-readiness claim is made here.
