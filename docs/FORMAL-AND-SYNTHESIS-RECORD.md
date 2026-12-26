# G1P formal and synthesis evidence record

## Formal properties

The formal harness constrains reset to be asserted in the initial formal state and deasserted thereafter. It checks that the guardrail lock remains asserted, safe tokens pass only under a valid zero-flag decision, blocked tokens select the configured fallback, unavailable policy decisions raise `policy_fault`, audit pulses and captured reasons correspond to blocked inputs, and the audit counter never wraps after saturation.

The CI target uses Yosys to lower the RTL and Z3 through `yosys-smtbmc` for induction-based checks. A passing result applies to the formal harness assumptions and parameterization in that run. It does not prove the upstream classifier is correct, that the policy bus is authenticated, or that a particular physical implementation is free of faults.

## Generic synthesis

The generic Yosys synthesis target checks hierarchy and synthesizability, emits `build/g1p_guardrail_generic_netlist.json`, and records cell statistics. Generic synthesis is a structural baseline only. It is not a vendor-specific FPGA bitstream, ASIC mapped netlist, floorplan, place-and-route result, STA report, power estimate, or signoff.

## Required target data

Before device-specific synthesis, provide either:

- FPGA: vendor, exact part number, speed grade, package, tool version, clock frequency, I/O standards, pin constraints, reset polarity/requirements, and board constraints; or
- ASIC: process node, foundry/PDK release, standard-cell libraries and corners, SRAM/macros if any, clock target, IO delays/loads, operating voltage/temperature corners, and synthesis/STA tool versions.

The target flow must preserve source and tool versions, constraints, synthesis logs, mapped netlist, timing reports, CDC/RDC reports, resource/area and power reports, and reproducible checksums.
