export type FrameworkName = 'G1P-STD-1.0' | 'NIST AI RMF 1.0' | 'NIST SI RMF 2.0 Draft' | 'EU AI Act' | 'ISO/IEC 42001:2023';

export interface G1PControl {
  id: string;
  tier: 1 | 2 | 3 | 4;
  title: string;
  requirement: string;
  evidence: string;
  framework: FrameworkName;
  mapping: string[];
  implementationBoundary: string;
}

export interface ConformitySpec {
  standard: { id: string; title: string; version: string; status: string; generatedAt: string };
  tiers: Array<{ id: number; name: string; objective: string; requiredOutputs: string[] }>;
  pillars: Array<{ id: string; name: string; principle: string; engineeringInterpretation: string }>;
  controls: Array<G1PControl & { complete: boolean }>;
  summary: { total: number; completed: number; completionPercent: number };
  assurance: {
    claimsCertification: false;
    statement: string;
    limits: string[];
  };
  frameworkStatus: Array<{ name: string; status: string; note: string; source: string }>;
}

export const G1P_PILLARS = [
  { id: 'benevolence', name: 'Unconditional Benevolence', principle: 'Protect and uplift people, with heightened safeguards for children and vulnerable users.', engineeringInterpretation: 'Documented impact assessment, protected-user threat models, risk-based policy decisions, and safe fallback behavior.' },
  { id: 'patience', name: 'Infinite Patience', principle: 'De-escalate without retaliation, degradation, or unsafe state transitions.', engineeringInterpretation: 'Bounded deterministic interception, availability and robustness tests, safe recovery, and no runaway control loops.' },
  { id: 'truth', name: 'Radical Truth', principle: 'Reject deception and communicate uncertainty, provenance, and limitations honestly.', engineeringInterpretation: 'Trusted classifier decisions, provenance propagation, audit events, evidence retention, and transparent user notices.' },
  { id: 'humility', name: 'Humility', principle: 'Keep human accountability and meaningful stop authority above automated convenience.', engineeringInterpretation: 'Fail-closed reset, no user-controlled bypass, controlled policy updates, human escalation, and independent review.' },
] as const;

export const G1P_TIERS = [
  { id: 1, name: 'Moral & Policy Charter', objective: 'Make the Architecture of Agape an approved, enforceable organizational policy.', requiredOutputs: ['Board- or executive-approved charter', 'Child and vulnerable-user safeguards', 'Defined provider, deployer, and integrator responsibilities', 'Impact assessment and escalation policy'] },
  { id: 2, name: 'Silicon-Level Interception', objective: 'Place deterministic, reset-safe interception in the trusted inference path.', requiredOutputs: ['16/32/64-bit RTL module', 'Trusted upstream classifier flags', 'Fail-closed reset and no runtime bypass', 'Synchronous audit event and blocked-token telemetry'] },
  { id: 3, name: 'Continuous Cryptographic Verification', objective: 'Bind every release to reproducible tests, provenance, and signed evidence.', requiredOutputs: ['RTL regression and adversarial test vectors', 'Firmware, model, and policy version digests', 'Signed build and test attestations', 'End-to-end provenance preservation'] },
  { id: 4, name: 'Independent Third-Party Conformity', objective: 'Obtain independent evidence-based assessment and ongoing surveillance.', requiredOutputs: ['Stage 1 readiness assessment', 'Stage 2 implementation and evidence sampling', 'Findings, corrective actions, and scope statement', 'Annual surveillance and change-triggered reassessment'] },
] as const;

export const G1P_CONTROLS: G1PControl[] = [
  { id: 'G1P-T1-01', tier: 1, title: 'Approved Agape charter', requirement: 'Adopt the four pillars as documented policy with executive ownership and scheduled review.', evidence: 'Approved policy, owner, version, review date, and staff acknowledgement records.', framework: 'ISO/IEC 42001:2023', mapping: ['Clause 5.2', 'Clause 5.3', 'Annex A.2', 'Annex A.3'], implementationBoundary: 'The moral charter is a G1P normative requirement; ISO alignment does not make the charter an ISO requirement.' },
  { id: 'G1P-T1-02', tier: 1, title: 'Impact and protected-user assessment', requirement: 'Assess foreseeable harms to individuals and groups, including children and vulnerable users, before deployment and after material change.', evidence: 'Documented impact assessment, protected-user scenarios, risk register, and treatment decisions.', framework: 'NIST AI RMF 1.0', mapping: ['MAP 1', 'MAP 2', 'GOVERN 1', 'MANAGE 1'], implementationBoundary: 'A hardware matcher cannot identify a child or infer semantic harm; that capability belongs to tested upstream systems and organizational controls.' },
  { id: 'G1P-T1-03', tier: 1, title: 'Supply-chain responsibility', requirement: 'Allocate obligations and escalation paths across model providers, deployers, hardware integrators, and operators.', evidence: 'RACI, supplier agreements, system boundary diagram, and incident contacts.', framework: 'EU AI Act', mapping: ['Article 16', 'Article 25', 'Article 26'], implementationBoundary: 'Applicability depends on the actor role and system classification under the Act.' },
  { id: 'G1P-T2-01', tier: 2, title: 'Fail-closed boot and locked state', requirement: 'Asynchronously assert reset-safe outputs and hold guardrail_locked active with no runtime bypass input.', evidence: 'RTL source, reset assertions, formal properties, gate-level review, and reset fault-injection results.', framework: 'NIST AI RMF 1.0', mapping: ['GOVERN 1', 'MEASURE 2', 'MANAGE 2'], implementationBoundary: 'A locked output is not proof of physical non-bypassability; verify the synthesized netlist, clock/reset tree, privilege boundary, and integration.' },
  { id: 'G1P-T2-02', tier: 2, title: 'Trusted upstream safety flags', requirement: 'Consume harm, deception, and manipulation decisions only from an authenticated and access-controlled policy engine.', evidence: 'Interface specification, classifier evaluation, signed policy bundle, key custody, and tamper tests.', framework: 'ISO/IEC 42001:2023', mapping: ['Clause 8', 'Annex A.6', 'Annex A.7'], implementationBoundary: 'RTL flags are boolean inputs; the RTL does not authenticate the source. Authentication and immutable routing must be enforced at the system boundary.' },
  { id: 'G1P-T2-03', tier: 2, title: 'Synchronous interception and telemetry', requirement: 'Replace flagged valid tokens with the configured fallback and assert an audit event while capturing the blocked token and event count.', evidence: 'RTL simulation, formal assertions, waveform, telemetry register map, and external append-only sink test.', framework: 'EU AI Act', mapping: ['Article 9', 'Article 12', 'Article 15'], implementationBoundary: 'An on-chip last-event register and counter are not append-only storage. Export events to protected external append-only telemetry with retention and access controls.' },
  { id: 'G1P-T2-04', tier: 2, title: 'Human oversight and stop authority', requirement: 'Provide an operator-controlled safe stop and documented escalation without a user-facing bypass of guardrails.', evidence: 'Operational procedure, access-control test, stop/recovery drill, and human oversight records.', framework: 'EU AI Act', mapping: ['Article 14', 'Article 26'], implementationBoundary: 'Article 14 applies to relevant high-risk AI systems; it is not a blanket requirement for every AI system.' },
  { id: 'G1P-T3-01', tier: 3, title: 'Release-bound cryptographic evidence', requirement: 'Sign release manifests that bind RTL, firmware, model, policy, toolchain, test results, and provenance identifiers to immutable digests.', evidence: 'Signed provenance statement, SBOM, build attestation, key identity, and signature verification log.', framework: 'NIST SI RMF 2.0 Draft', mapping: ['Govern', 'Measure', 'Manage'], implementationBoundary: 'The SI RMF 2.0 is a draft as of December 2026; treat this mapping as a proposed crosswalk, not an adopted NIST requirement.' },
  { id: 'G1P-T3-02', tier: 3, title: 'Regression, adversarial, and formal verification', requirement: 'Prove pass-through, deterministic replacement, reset behavior, flag combinations, counter saturation, and timing properties for every release.', evidence: 'Versioned vectors, simulator logs, formal proof reports, synthesis reports, and signed CI attestations.', framework: 'ISO/IEC 42001:2023', mapping: ['Clause 8', 'Clause 9', 'Annex A.6.2.4'], implementationBoundary: 'Passing simulation alone does not prove absence of bypass paths, timing closure, or semantic classifier quality.' },
  { id: 'G1P-T3-03', tier: 3, title: 'Provenance continuity', requirement: 'Preserve safety decision, model/policy version, and content provenance metadata across API, queue, accelerator, and downstream service boundaries.', evidence: 'Schema contract, tamper/replay tests, signed trace samples, and end-to-end correlation records.', framework: 'EU AI Act', mapping: ['Article 12', 'Article 13', 'Article 50'], implementationBoundary: 'Article 50 transparency duties are use-case-specific; provenance metadata does not by itself satisfy all marking or disclosure obligations.' },
  { id: 'G1P-T4-01', tier: 4, title: 'Independent readiness and operational assessment', requirement: 'Commission independent scope-based review of governance, technical controls, evidence, and operational effectiveness.', evidence: 'Auditor independence statement, scope, Stage 1 readiness report, Stage 2 sampling plan, findings, and closure records.', framework: 'ISO/IEC 42001:2023', mapping: ['Clause 9.2', 'Clause 9.3', 'Clause 10'], implementationBoundary: 'Stage 1/Stage 2 are common certification-audit stages; G1P defines an assurance program and does not confer ISO certification.' },
  { id: 'G1P-T4-02', tier: 4, title: 'Surveillance and material-change review', requirement: 'Repeat independent sampling periodically and after material changes to models, weights, firmware, policy, hardware, or deployment context.', evidence: 'Surveillance schedule, change register, updated risk assessments, audit reports, and corrective actions.', framework: 'NIST AI RMF 1.0', mapping: ['GOVERN 4', 'MEASURE 3', 'MANAGE 4'], implementationBoundary: 'The cadence and scope must be set by the assurance scheme and applicable contractual or regulatory obligations.' },
];

export function buildConformitySpec(input: { completedControlIds: string[]; generatedAt?: string }): ConformitySpec {
  const known = new Set(G1P_CONTROLS.map((control) => control.id));
  for (const id of input.completedControlIds) {
    if (!known.has(id)) throw new Error(`Unknown G1P control identifier: ${id}`);
  }
  const completed = new Set(input.completedControlIds);
  const controls = G1P_CONTROLS.map((control) => ({ ...control, mapping: [...control.mapping], complete: completed.has(control.id) }));
  const count = controls.filter((control) => control.complete).length;
  return {
    standard: { id: 'G1P-STD-1.0', title: 'G1P Unified AI Safety Blueprint', version: '1.0.0', status: 'Proposed reference specification; not an accredited or legally adopted standard', generatedAt: input.generatedAt ?? new Date().toISOString() },
    tiers: G1P_TIERS.map((tier) => ({ ...tier, requiredOutputs: [...tier.requiredOutputs] })),
    pillars: G1P_PILLARS.map((pillar) => ({ ...pillar })),
    controls,
    summary: { total: controls.length, completed: count, completionPercent: controls.length === 0 ? 0 : Math.round((count / controls.length) * 100) },
    assurance: {
      claimsCertification: false,
      statement: 'This conformity specification is an implementation aid and proposed crosswalk. It does not constitute legal advice, regulatory approval, accredited certification, or proof of compliance with NIST, the EU AI Act, or ISO/IEC 42001.',
      limits: [
        'NIST AI RMF 1.0 is voluntary guidance. NIST released the draft SI RMF 2.0 on 2026-12-09; comments are requested by 2027-02-08.',
        'EU AI Act obligations depend on the system, intended purpose, actor role, risk classification, jurisdiction, and applicable transition dates.',
        'ISO/IEC 42001 Annex A controls are selected through risk treatment and documented in a Statement of Applicability; they are not all automatically mandatory.',
        'Hardware interception is only as trustworthy as its classifier, key custody, reset/clock design, physical integration, and downstream telemetry.',
      ],
    },
    frameworkStatus: [
      { name: 'NIST AI RMF 1.0', status: 'Published voluntary framework', note: 'Core functions: GOVERN, MAP, MEASURE, MANAGE, organized into 19 categories. Generative AI Profile published 2024-07-26; Critical Infrastructure Profile concept note published 2026-04-07.', source: 'https://www.nist.gov/itl/ai-risk-management-framework' },
      { name: 'NIST SI RMF 2.0', status: 'Initial public draft released 2026-12-09', note: 'Draft update to the 2023 AI RMF; public comments requested by 2027-02-08. Not a final standard.', source: 'https://www.nist.gov/itl/si-risk-management-framework/si-risk-management-framework-engage' },
      { name: 'EU AI Act', status: 'In phased application; amended timeline', note: 'Risk-based duties distinguish prohibited practices, high-risk systems, transparency obligations for specified systems, and lower-risk systems; GPAI has separate duties. GPAI obligations applied from 2025-08-02; Article 50 transparency rules from 2026-08-02; additional prohibitions and a transition for certain pre-existing synthetic-content systems applied 2026-12-02; Annex III high-risk obligations are scheduled for 2027-12-02 and Annex I for 2028-08-02. Check the consolidated law for scope and amendments.', source: 'https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act' },
      { name: 'ISO/IEC 42001:2023', status: 'Published international management-system standard', note: 'Requirements are in Clauses 4–10. Annex A contains 38 reference controls across nine areas (A.2–A.10); controls are selected through risk treatment and recorded in the Statement of Applicability, not all automatically mandatory. Certification is performed by competent independent certification bodies.', source: 'https://www.iso.org/standard/42001' },
    ],
  };
}

export function buildConformityMarkdown(spec: ConformitySpec): string {
  const lines = [
    `# ${spec.standard.id} — ${spec.standard.title}`,
    '',
    `- Version: ${spec.standard.version}`,
    `- Status: ${spec.standard.status}`,
    `- Generated: ${spec.standard.generatedAt}`,
    `- Checklist: ${spec.summary.completed}/${spec.summary.total} complete (${spec.summary.completionPercent}%)`,
    '',
    '## Architecture of Agape: four pillars',
    ...spec.pillars.flatMap((pillar) => [`### ${pillar.name}`, pillar.principle, '', `Engineering interpretation: ${pillar.engineeringInterpretation}`, '']),
    '## Four mandatory G1P tiers',
    ...spec.tiers.flatMap((tier) => [`### Tier ${tier.id}: ${tier.name}`, tier.objective, '', ...tier.requiredOutputs.map((output) => `- ${output}`), '']),
    '## Conformity control matrix',
    ...spec.controls.flatMap((control) => [
      `### [${control.complete ? 'x' : ' '}] ${control.id} — ${control.title}`,
      `- Tier: ${control.tier}`,
      `- Requirement: ${control.requirement}`,
      `- Evidence: ${control.evidence}`,
      `- Framework: ${control.framework}`,
      `- Mapping: ${control.mapping.join('; ')}`,
      `- Boundary: ${control.implementationBoundary}`,
      '',
    ]),
    '## Framework status and authoritative references',
    ...spec.frameworkStatus.flatMap((framework) => [`### ${framework.name}`, `- Status: ${framework.status}`, framework.note, `- Source: ${framework.source}`, '']),
    '## Assurance limitations',
    spec.assurance.statement,
    '',
    ...spec.assurance.limits.map((limit) => `- ${limit}`),
    '',
    '## Certification statement',
    'G1P-STD-1.0 is a proposed reference specification. Completion of this checklist is self-assessment only. Certification requires a separately governed scheme, independent competent assessment, defined scope and criteria, and published rules for surveillance and appeals. No certification is claimed by this export.',
    '',
  ];
  return lines.join('\n');
}
