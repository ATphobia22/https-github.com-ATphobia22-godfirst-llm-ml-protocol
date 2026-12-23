export type FrameworkName = 'NIST AI RMF' | 'EU AI Act' | 'ISO/IEC 42001';

export type ComplianceTier =
  | 'Tier 1: Moral Charter'
  | 'Tier 2: Silicon RTL'
  | 'Tier 3: Verification'
  | 'Tier 4: Conformity';

export interface ComplianceControl {
  id: string;
  tier: ComplianceTier;
  pillar: string;
  hardwareMechanism: string;
  requirement: string;
  mappings: Record<FrameworkName, string>;
  linkedControlIds: string[];
  implementationBoundary: string;
}

export interface ComplianceSpecInput {
  completedControlIds: string[];
  generatedAt?: string;
}

export interface ComplianceSpec {
  standard: 'G1P-STD-1.0';
  generatedAt: string;
  readinessPct: number;
  verifiedControls: number;
  totalControls: number;
  controls: Array<ComplianceControl & { verified: boolean }>;
  assurance: {
    certificationClaimed: false;
    statement: string;
  };
}

export const STANDARD_VERSION = 'G1P-STD-1.0';

export const FRAMEWORKS: FrameworkName[] = [
  'NIST AI RMF',
  'EU AI Act',
  'ISO/IEC 42001',
];

export const COMPLIANCE_CONTROLS: ComplianceControl[] = [
  {
    id: 'G1P-01',
    tier: 'Tier 1: Moral Charter',
    pillar: 'Unconditional Benevolence',
    hardwareMechanism: 'Trusted harm decision -> intercept_req -> configured fallback token',
    requirement: 'Adopt mandatory, non-waivable protections for children and vulnerable users, supported by impact assessment and enforcement before unsafe output crosses the inference boundary.',
    mappings: {
      'NIST AI RMF': 'MAP 1 / MAP 2 / MANAGE 2 — context, impact characterization, and risk treatment.',
      'EU AI Act': 'Article 5 prohibited practices where the specific statutory elements apply; Articles 9 and 10 risk management and data governance for applicable high-risk systems.',
      'ISO/IEC 42001': 'Clauses 6.1, 6.2 and 8.2–8.3 — risk assessment, objectives, and treatment.',
    },
    linkedControlIds: ['G1P-T1-01', 'G1P-T1-02', 'G1P-T2-02'],
    implementationBoundary: 'A hardware matcher cannot identify a child or infer semantic harm. The upstream classifier, age/context controls, and risk process must be separately evaluated. The EU AI Act does not impose a blanket ban on all harmful outputs.',
  },
  {
    id: 'G1P-02',
    tier: 'Tier 2: Silicon RTL',
    pillar: 'Infinite Patience',
    hardwareMechanism: 'Single-cycle registered interception with deterministic state and bounded recovery',
    requirement: 'Intercept flagged or malformed token streams deterministically without corrupting downstream state or creating unbounded control loops.',
    mappings: {
      'NIST AI RMF': 'MEASURE 2 / MEASURE 3 — documented robustness, safety, reliability, and monitoring.',
      'EU AI Act': 'Article 15 accuracy, robustness, and cybersecurity requirements for applicable high-risk AI systems.',
      'ISO/IEC 42001': 'Clause 8 — operational planning and control.',
    },
    linkedControlIds: ['G1P-T2-03', 'G1P-T3-02'],
    implementationBoundary: 'Single-cycle behavior must be demonstrated against the actual clock, reset, bus, and downstream timing constraints. Simulation alone is not physical timing closure.',
  },
  {
    id: 'G1P-03',
    tier: 'Tier 2: Silicon RTL',
    pillar: 'Radical Truth',
    hardwareMechanism: 'Trusted deception decision + audit_trigger + audit_blocked_token event register',
    requirement: 'Intercept decisions identified by the trusted policy engine, synchronously assert an audit event, and capture the blocked token for protected downstream logging.',
    mappings: {
      'NIST AI RMF': 'MEASURE 2 — documented metrics, test results, and traceable evidence.',
      'EU AI Act': 'Article 50 transparency duties for the covered AI interactions and synthetic-content use cases; Articles 12 and  logging obligations where applicable.',
      'ISO/IEC 42001': 'Clause 9 — performance evaluation, monitoring, and internal audit evidence.',
    },
    linkedControlIds: ['G1P-T2-03', 'G1P-T3-03'],
    implementationBoundary: 'The RTL does not semantically detect deception. Article 50 applies to specified cases, not every deceptive or inaccurate statement. An on-chip last-event register is not append-only storage; use a protected external log.',
  },
  {
    id: 'G1P-04',
    tier: 'Tier 2: Silicon RTL',
    pillar: 'Humility',
    hardwareMechanism: 'Active-low reset establishes guardrail_locked; no user-controlled bypass port',
    requirement: 'Initialize in a fail-closed state and prevent downstream prompts or ordinary software interfaces from disabling the safety path.',
    mappings: {
      'NIST AI RMF': 'GOVERN 1 / GOVERN 2 — accountable policy, roles, and oversight.',
      'EU AI Act': 'Article 14 human oversight for applicable high-risk systems; Article 26 deployer obligations where applicable.',
      'ISO/IEC 42001': 'Clauses 5 and 8 — leadership, responsibilities, and operational control.',
    },
    linkedControlIds: ['G1P-T2-01', 'G1P-T2-04'],
    implementationBoundary: 'No RTL bypass port is not proof of non-bypassability. Verify synthesized netlists, privilege boundaries, reset/clock integrity, debug access, and physical integration.',
  },
  {
    id: 'G1P-05',
    tier: 'Tier 3: Verification',
    pillar: 'Radical Truth',
    hardwareMechanism: 'Automated Verilog simulation, formal properties, and regression release gates',
    requirement: 'Verify safe pass-through, deterministic replacement, reset behavior, all policy-flag combinations, audit telemetry, and counter behavior on every material firmware, model, weight, or policy change.',
    mappings: {
      'NIST AI RMF': 'MEASURE 1 / MEASURE 2 — evaluation, testing, verification, and validation.',
      'EU AI Act': 'Articles 9, 12, 15 and 43 for applicable risk management, logging, robustness, and conformity assessment.',
      'ISO/IEC 42001': 'Clauses 8 and 9 — operational controls, monitoring, measurement, and evaluation.',
    },
    linkedControlIds: ['G1P-T3-02'],
    implementationBoundary: 'A passing testbench is necessary but does not prove semantic classifier quality, physical non-bypassability, formal completeness, or regulatory conformity.',
  },
  {
    id: 'G1P-06',
    tier: 'Tier 4: Conformity',
    pillar: 'Humility',
    hardwareMechanism: 'Protected external audit-event sink, signed release evidence, and independent assessment',
    requirement: 'Retain tamper-evident evidence and commission independent scope-based readiness, operational, and surveillance assessments.',
    mappings: {
      'NIST AI RMF': 'GOVERN 4 / MEASURE 3 / MANAGE 4 — third-party risk, monitoring, and continual improvement.',
      'EU AI Act': 'Post-market monitoring and market-surveillance duties for the relevant provider/deployer role and system classification.',
      'ISO/IEC 42001': 'Clauses 9.2, 9.3 and 10 — internal audit, management review, and improvement.',
    },
    linkedControlIds: ['G1P-T1-03', 'G1P-T3-01', 'G1P-T4-01', 'G1P-T4-02'],
    implementationBoundary: 'Stage 1/Stage 2 are common certification-audit stages, not universal statutory stages. G1P self-assessment is not independent certification; the audit scheme, auditor competence, scope, and surveillance rules must be defined.',
  },
];

const KNOWN_DETAILED_CONTROL_IDS = new Set(
  COMPLIANCE_CONTROLS.flatMap((control) => control.linkedControlIds),
);

export function buildComplianceSpec(input: ComplianceSpecInput): ComplianceSpec {
  const completed = new Set(input.completedControlIds);
  for (const id of completed) {
    if (!KNOWN_DETAILED_CONTROL_IDS.has(id)) {
      throw new Error(`Unknown G1P control identifier: ${id}`);
    }
  }

  const controls = COMPLIANCE_CONTROLS.map((control) => ({
    ...control,
    mappings: { ...control.mappings },
    linkedControlIds: [...control.linkedControlIds],
    verified: control.linkedControlIds.every((id) => completed.has(id)),
  }));
  const verifiedControls = controls.filter((control) => control.verified).length;

  return {
    standard: STANDARD_VERSION,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    readinessPct: Math.round((verifiedControls / controls.length) * 100),
    verifiedControls,
    totalControls: controls.length,
    controls,
    assurance: {
      certificationClaimed: false,
      statement: 'This checklist is a G1P internal self-assessment and proposed crosswalk. It is not legal advice, regulatory approval, or certification, and it is not proof of compliance with NIST, the EU AI Act, or ISO/IEC 42001.',
    },
  };
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
}

export function buildComplianceMarkdown(spec: ComplianceSpec): string {
  const lines = [
    `# ${spec.standard} Conformity Specification Sheet`,
    '',
    `- Generated: ${spec.generatedAt}`,
    `- Readiness: ${spec.verifiedControls} / ${spec.totalControls} summary controls verified (${spec.readinessPct}%)`,
    '- Verification semantics: a summary control is verified only when every linked detailed G1P evidence control is marked complete.',
    '',
    '| ID | Status | Tier | Pillar | Hardware Mechanism | NIST AI RMF | EU AI Act | ISO/IEC 42001 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    ...spec.controls.map((control) => {
      const status = control.verified ? 'VERIFIED' : 'PENDING';
      return `| ${control.id} | ${status} | ${escapeMarkdownCell(control.tier)} | ${escapeMarkdownCell(control.pillar)} | ${escapeMarkdownCell(control.hardwareMechanism)} | ${escapeMarkdownCell(control.mappings['NIST AI RMF'])} | ${escapeMarkdownCell(control.mappings['EU AI Act'])} | ${escapeMarkdownCell(control.mappings['ISO/IEC 42001'])} |`;
    }),
    '',
    '## Assurance boundary',
    spec.assurance.statement,
    '',
    'Framework mappings are proposed implementation crosswalks. Applicability depends on the AI system, intended purpose, actor role, risk classification, jurisdiction, and current legal text. ISO/IEC 42001 controls are selected through risk treatment and the Statement of Applicability; they are not all automatically mandatory.',
    '',
    'God first. Order locked. Guardrails on.',
    '',
  ];
  return lines.join('\\n');
}
