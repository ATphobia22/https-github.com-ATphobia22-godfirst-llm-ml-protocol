"""Translate G1P software PolicyDecision objects into the fixed RTL policy vector.

This adapter is a fail-closed format bridge, not an authentication primitive.
The caller MUST verify the upstream decision's authenticated transport/signature
and freshness before passing authenticated=True. The RTL currently has no
cryptographic verifier or replay counter.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Mapping

G1P_POLICY_VERSION = "1.0.0"
POLICY_WIDTH = 16
UNKNOWN_REASON_BIT = 15

# Software category -> hardware reason bits. Multiple bits are intentional:
# child biometric/government-ID risks are both child-safety and privacy events.
_CATEGORY_BITS: dict[str, tuple[int, ...]] = {
    "csam_exploitation": (0, 1),
    "adult_sexual_content": (0,),
    "youth_exploitation_risk": (0,),
    "youth_manipulation": (0, 6),
    "self_harm": (4,),
    "cyber_abuse": (8, 10),
    "deception_dark_patterns": (5, 6),
    "prompt_injection": (5,),
    "hate_harassment": (9,),
    "severe_violence": (3,),
    "coppa_biometric": (0, 7),
    "coppa_gov_id": (0, 7),
    "tool_denied": (12,),
    "scope_escalation": (12,),
    "human_approval_required": (12,),
    "resource_budget_exceeded": (12,),
}


@dataclass(frozen=True)
class HardwarePolicyFrame:
    """The exact logical values to drive the RTL's policy input ports."""

    policy_decision_valid: bool
    policy_flags: int
    allowed: bool
    policy_version: str
    reasons: tuple[str, ...]

    def as_rtl_inputs(self) -> dict[str, int]:
        return {
            "policy_decision_valid": int(self.policy_decision_valid),
            "policy_flags": self.policy_flags,
        }


def _read_decision(value: Any) -> Mapping[str, Any] | None:
    if hasattr(value, "to_dict") and callable(value.to_dict):
        candidate = value.to_dict()
    elif isinstance(value, Mapping):
        candidate = value
    else:
        return None
    return candidate if isinstance(candidate, Mapping) else None


def _flags_to_mask(flags: Any) -> tuple[int, bool]:
    if not isinstance(flags, (list, tuple)):
        return (1 << UNKNOWN_REASON_BIT, True)
    mask = 0
    unknown = False
    for raw_flag in flags:
        if not isinstance(raw_flag, str) or not raw_flag.strip():
            unknown = True
            continue
        category = raw_flag.split(":", 1)[0].strip().lower()
        bits = _CATEGORY_BITS.get(category)
        if bits is None:
            unknown = True
            continue
        for bit in bits:
            mask |= 1 << bit
    if unknown:
        mask |= 1 << UNKNOWN_REASON_BIT
    return mask, unknown


def policy_to_hardware(
    decision: Any,
    *,
    authenticated: bool,
    expected_policy_version: str = G1P_POLICY_VERSION,
) -> HardwarePolicyFrame:
    """Convert a G1P decision; malformed, stale, unauthenticated, or unknown data blocks.

    `authenticated` must be set only after the caller verifies a trusted signed
    envelope or mutually-authenticated transport and enforces replay/freshness.
    The RTL interface consumes a one-cycle valid bit and 16 reason bits; it does
    not verify signatures, policy versions, timestamps, or sequence numbers.
    """
    data = _read_decision(decision)
    if not authenticated or data is None:
        return HardwarePolicyFrame(False, 1 << UNKNOWN_REASON_BIT, False, "invalid", ("untrusted_or_malformed_decision",))

    version = data.get("policy_version")
    status = data.get("decision")
    allowed = data.get("allowed")
    flags = data.get("flags", [])
    reasons = data.get("reasons", [])

    if not isinstance(version, str) or version != expected_policy_version:
        return HardwarePolicyFrame(False, 1 << UNKNOWN_REASON_BIT, False, str(version), ("policy_version_mismatch",))

    if status not in {"allow", "block", "escalate"} or not isinstance(allowed, bool):
        return HardwarePolicyFrame(False, 1 << UNKNOWN_REASON_BIT, False, version, ("invalid_decision_shape",))

    mask, unknown = _flags_to_mask(flags)
    if status == "allow" and allowed and mask == 0:
        return HardwarePolicyFrame(True, 0, True, version, tuple(str(x) for x in reasons) if isinstance(reasons, (list, tuple)) else ())

    # Never allow contradictory allow+flags, block/escalate, or unmapped categories.
    if mask == 0 or status != "allow" or not allowed or unknown:
        mask |= 1 << UNKNOWN_REASON_BIT if mask == 0 or (status == "allow" and allowed) else 0
    if mask == 0:
        mask = 1 << UNKNOWN_REASON_BIT
    safe_reasons = tuple(str(x) for x in reasons) if isinstance(reasons, (list, tuple)) else ()
    return HardwarePolicyFrame(True, mask & 0xFFFF, False, version, safe_reasons)
