# G1P Regulatory Traceability Baseline — 2026-12-23

This file is a documentary governance baseline accompanying the fixed Verilog design. Regulatory deadlines are not hardwired into the RTL: legal applicability depends on the system's intended purpose, provider/deployer role, market placement, jurisdiction, and the current consolidated legal text. Update this file through reviewed change control whenever an authoritative source changes.

## NIST Super Intelligence Risk Management Framework 2.0

- **Publication:** NIST published the initial public draft of SI RMF 2.0 on 2026-12-09. NIST describes it as the first update to the 2023 AI RMF 1.0.
- **Status:** Voluntary draft guidance, not a binding regulation or certification scheme.
- **Comment deadline:** 2027-02-08.
- **G1P evidence:** Maintain an approved crosswalk for Govern, Map, Measure, and Manage; retain risk assessments, model/system evaluations, test results, issue records, and risk treatment decisions.
- **Change control:** Revalidate the crosswalk when NIST publishes a revised draft or final version; do not represent a draft as a mandatory legal obligation.

Primary sources:
- https://www.nist.gov/news-events/news/2026/12/nist-drafts-updated-super-intelligence-risk-management-framework-seeks
- https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.2400-101.ipd.pdf

## EU Artificial Intelligence Act — milestones

The European Commission AI Act Service Desk timeline, which notes the Digital Omnibus on AI amendments, states:

| Date | Milestone | G1P engineering evidence |
| --- | --- | --- |
| 2026-08-02 | Article 50 transparency requirements generally start applying; enforcement begins for applicable provisions. | Identify covered synthetic-content systems and implement the applicable marking/detection process outside the token gate. |
| 2026-12-02 | New Article 5(1)(ba) and (bb) prohibitions for systems generating/manipulating non-consensual intimate material and child sexual abuse material apply. Transitional Article 50(2) marking/detection deadline applies to certain systems already placed on the market before 2026-08-02. | Upstream classifiers/policy services must identify relevant content and decisions; map decision outputs to policy bits [1] and [2]; preserve evidence and system-role analysis. |
| 2027-12-02 | Annex III high-risk system obligations apply. | Maintain system classification, provider/deployer responsibility, risk controls, logging, human oversight, and conformity evidence as applicable. |
| 2028-08-02 | Annex I high-risk AI embedded in regulated products obligations apply. | Integrate the guardrail into the product's safety lifecycle and applicable sectoral conformity process. |

**Interpretation limits:** The Article 50(2) transition is not a blanket new marking deadline for every generative system; the Commission timeline describes a transition for certain providers of systems already placed on the market before 2026-08-02. Article 5 prohibitions apply when the statutory elements are met. Annex III and Annex I dates must be checked against the consolidated regulation and amendments for the system in scope.

Primary sources:
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/faq/when-does-ai-act-go-effect-what-its-timeline-implementation
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/faq/when-does-enforcement-start
- https://eur-lex.europa.eu/eli/reg/2024/1689

## ISO/IEC 42001:2023 — AI Management System

- **Management-system requirements:** Clauses 4–10 address organizational context, leadership, planning, support, operation, performance evaluation, and improvement.
- **Annex A:** 38 reference controls across nine domains (A.2–A.10).
- **Applicability:** Annex A controls are reference controls selected through the organization's AI risk treatment. The organization documents necessary controls and justifies inclusion/exclusion in its Statement of Applicability (SoA). Do not state that all 38 controls are automatically mandatory for every organization.
- **Certification:** Independent certification is performed by a competent certification body under its applicable accreditation and audit scheme. Stage 1/Stage 2 are common audit stages, not a hardware property or an automatic legal deadline.
- **G1P evidence:** Maintain clause-level documented information, risk assessments/treatment, SoA, internal audit records, management reviews, corrective actions, and continual-improvement evidence. The RTL's event pulse and latest-event registers are only telemetry signals; they do not implement the AIMS or durable evidence retention.

Primary sources:
- https://www.iso.org/standard/42001
- https://www.iso.org/insights/iso-42001-explained

## RTL mapping boundary

The fixed hardware module exposes policy flags as a deterministic enforcement interface. Bits [0]–[15] are engineering reason categories, not legal definitions. In particular, the module does not determine whether content satisfies the legal definitions in Article 5, whether Article 50 applies, or whether a system is high-risk under Annex I or Annex III. Those determinations belong to the documented upstream policy, legal, and conformity processes.

Every deployment must document:
1. The owner of each upstream policy decision and its Provider/Deployer/Integrator role.
2. Classifier validation, operating thresholds, false-positive/false-negative handling, and model/version provenance.
3. The binding from policy decisions to the RTL reason bits.
4. The target-specific synthesis, CDC/RDC, formal, timing, and integration evidence.
5. The external append-only audit collector and evidence retention controls.

Last reviewed: 2026-12-23.
