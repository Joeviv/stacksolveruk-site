// File: src/data/menuData.ts

import {
  ShieldExclamationIcon,
  CpuChipIcon,
  PuzzlePieceIcon,
  ShieldCheckIcon,
  DocumentCheckIcon,
  ScaleIcon,
  BugAntIcon,
  ServerIcon,
  CircleStackIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

export type ImplementationStep = {
  step: number;
  title: string;
  description: string;
  longDescription?: string;
};

export type FeatureItem = {
  title: string;
  description: string;
};

export type SubSection = {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  implementationPlan: ImplementationStep[];
  features: (string | FeatureItem)[];
  image: string;
  isInteractiveBuilder?: boolean;
  techBadge?: string;
  videoId?: string;
};

export type Section = {
  id: string;
  title: string;
  icon: any;
  subsections: SubSection[];
};

const COMING_SOON_DESC = 'Detailed page in preparation. Please contact us at hello@stacksolveruk.com for current scope, methodology and engagement options.';

const placeholderImpl: ImplementationStep[] = [
  { step: 1, title: 'Discovery', description: 'Initial assessment of your current state, regulatory constraints and objectives.' },
  { step: 2, title: 'Design',    description: 'Tailored solution architecture aligned with your processes and standards.' },
  { step: 3, title: 'Delivery',  description: 'Implementation, training and documented handover.' },
  { step: 4, title: 'Support',   description: 'Ongoing retainer covering enhancements and continuous improvement.' }
];

const placeholderImage = '/og-image.png';

export const SERVICES_MENU: Section[] = [

  // ===== CYBER PRACTICE — our specialty =====
  {
    id: 'cyber',
    title: 'Cyber Security',
    icon: ShieldExclamationIcon,
    subsections: [
      {
        id: 'vulnerability-review',
        title: 'Vulnerability Review and 90-Day Plan',
        shortDescription: 'A practical first step: we review your internet-facing systems, cloud accounts and devices and give you a ranked 90-day plan. It is not a penetration test.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'Signed scope · 90-day plan',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Signed scope first', description: 'Nothing is scanned until you sign the scope and written authorisation (Computer Misuse Act 1990).' },
          { title: 'What we review', description: 'Internet-facing services, Microsoft 365 or Google Workspace settings, devices, backups and admin accounts.' },
          { title: 'A plan you can act on', description: 'Findings ranked by risk, with who fixes what in the next 90 days.' },
          { title: 'Not a penetration test', description: 'If you need one, the review shows where it is worth the money.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'security-retainer',
        title: 'Monthly Security and Compliance Retainer',
        shortDescription: 'For organisations of 10 to 250 people: a named security lead, monthly checks and a one-page report, with what is included agreed in writing.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'Monthly · one-page report',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Backups checked', description: 'We check that backups run and that they can be restored.' },
          { title: 'Access under control', description: 'MFA on every service, leavers removed and admin rights reviewed.' },
          { title: 'Kept up to date', description: 'Devices, network and email patched within Cyber Essentials timescales.' },
          { title: 'Vulnerability review twice a year', description: 'With the findings tracked to closure.' },
          { title: 'Data protection kept current', description: 'Records of processing, breach log and ICO fee renewal kept in order.' },
          { title: 'First response to an incident', description: 'A named contact during agreed hours, and a plan to follow.' },
          { title: 'Staff awareness', description: 'A short security session for your staff every six months.' },
          { title: 'One-page monthly report', description: 'What we checked, what changed and what needs a decision. What is included, and what is not, is set out in the contract.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'cyber-essentials-plus',
        title: 'Cyber Essentials Plus',
        shortDescription: 'We prepare you for Cyber Essentials and Cyber Essentials Plus, and keep you compliant all year.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'Requirements v3.3 · 5 controls',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Readiness and remediation', description: 'We check your devices, cloud services and accounts against the five controls and fix the gaps before the assessment, including after a failed audit.' },
          { title: 'Assessment by a licensed body', description: 'The certificate is issued by an IASME-licensed Certification Body, not by us. We prepare you and stay with you through the assessment.' },
          { title: 'Compliant all year', description: 'Patches within 14 days, MFA on every service and regular device checks, with a reminder well before renewal.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'penetration-testing',
        title: 'Penetration Testing',
        shortDescription: 'Independent security testing of your web applications, networks and cloud.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'OWASP · CIS Benchmarks',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Web application testing', description: 'OWASP-aligned assessment of your web platforms and APIs.' },
          { title: 'Infrastructure testing', description: 'Internal and external network testing against modern threat models.' },
          { title: 'Cloud security review', description: 'AWS, Azure and Google Cloud security configuration review against CIS benchmarks.' },
          { title: 'Written authorisation', description: 'Every test runs under a signed scope and written authorisation (Computer Misuse Act 1990). Where a contract requires a CREST or CHECK accredited tester, we arrange one.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'vciso-retainer',
        title: 'Virtual CISO (vCISO)',
        shortDescription: 'Senior security leadership on retainer, without the cost of a full-time hire.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Strategic security leadership', description: 'Board-level reporting, risk register ownership, regulatory engagement.' },
          { title: 'Programme delivery', description: 'Drives the implementation of the security roadmap with our delivery team.' },
          { title: 'A named security lead', description: 'One accountable person who owns your security roadmap and reports to your board.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'security-architecture',
        title: 'Security Architecture',
        shortDescription: 'Zero Trust, Identity, network segmentation and cloud security design.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Zero Trust design', description: 'Aligned with NIST 800-207 and BeyondCorp principles.' },
          { title: 'Identity & Access', description: 'IAM modernisation, passwordless, FIDO2.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'incident-response',
        title: 'Incident Response',
        shortDescription: 'Incident response retainer with agreed hours, playbooks and tabletop exercises.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'NIST 800-61 · SANS',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'IR retainer', description: 'Response hours and times agreed in writing, named contacts, regular drills.' },
          { title: 'Tabletop exercises', description: 'Board, IT and business-line scenarios facilitated by senior practitioners.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'security-awareness',
        title: 'Security Awareness',
        shortDescription: 'Phishing simulation, e-learning and culture programmes.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Phishing simulation', description: 'Continuous campaigns with detailed analytics.' },
          { title: 'Tailored content', description: 'Modules adapted to your industry and risk profile.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== AI PRACTICE =====
  {
    id: 'ai',
    title: 'AI & All Its Flavours',
    icon: CpuChipIcon,
    subsections: [
      {
        id: 'sovereign-ai',
        title: 'Sovereign AI',
        shortDescription: 'Private AI that runs on a machine in your office or in a UK-hosted environment you control. Your documents are not sent to a public AI service.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'On-premises or UK-hosted · DPIA where needed',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Your data stays yours', description: "Your documents are not sent to a public AI service and are not used to train anyone's models." },
          { title: 'Access by person and team', description: 'Each person sees only what their role allows, with a usage log for your audits.' },
          { title: 'Agreed in writing', description: 'We agree in writing which data may go where, and complete a data protection impact assessment where personal data is involved.' },
          { title: 'Start with a pilot', description: 'One process or set of documents first, with a clear go or no-go before you scale.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'ethical-ai-sandbox',
        title: 'Ethical AI Sandbox',
        shortDescription: 'Auditable AI piloting framework for regulated environments.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'EU AI Act · ISO 42001 · NIST AI RMF',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Compliance by design', description: 'DPIA, AI Risk Assessment and EU AI Act mapping delivered with the pilot.' },
          { title: 'Predictable timeline', description: 'A defined POC scope with a clear go / no-go before scale-out.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'private-rag',
        title: 'Private RAG',
        shortDescription: 'Retrieval-augmented generation across your documents, fully on-premise or in your private cloud.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'AWS Bedrock · Azure OpenAI · Ollama · vLLM',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Zero data egress', description: 'Models running entirely inside your perimeter. Your data never leaves your infrastructure.' },
          { title: 'Audit-ready logs', description: 'Immutable logs for compliance evidence, ISO 27001 and ISAE 3402 compatible.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'ai-governance-iso-42001',
        title: 'AI Governance (ISO 42001)',
        shortDescription: 'Build the AI Management System the new EU AI Act and UK regulators expect.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'ISO 42001:2023 · NIST AI RMF · EU AI Act',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'AI Governance Charter', description: 'Policies, principles, roles and decision rights.' },
          { title: 'Risk Assessment', description: 'AI-specific risk register aligned to EU AI Act categories.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'agentic-ai',
        title: 'Agentic AI',
        shortDescription: 'Multi-agent systems with tool use for research, drafting, classification and routing.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Tool use & function calling', description: 'Production-grade agentic patterns.' },
          { title: 'Sandbox & safety', description: 'Authorisation boundaries and audit trails by default.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'ai-act-compliance',
        title: 'EU AI Act Compliance',
        shortDescription: 'Programmes to meet the new EU AI Act obligations for high-risk and general-purpose systems.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'EU AI Act · UK AI WP',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Risk classification', description: 'Map your systems to AI Act categories (Annex III, GPAI).' },
          { title: 'Documentation & DPIAs', description: 'Auditable artefacts ready for regulators and clients.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== AI BY FUNCTION (Procurement+AI and HR+AI as anchors) =====
  {
    id: 'areas-ai',
    title: 'AI by Function',
    icon: PuzzlePieceIcon,
    subsections: [
      {
        id: 'procurement-ai',
        title: 'Procurement + AI',
        shortDescription: 'Vendor scoring, spend analysis and contract intelligence — embedded in the function.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Vendor risk scoring', description: 'Automated assessment of financial, compliance and performance risk.' },
          { title: 'Spend categorisation', description: 'Auto-tagging from invoice text and ERP data.' },
          { title: 'Contract intelligence', description: 'Lifecycle alerts, clause comparison, auto-renewal flags.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'hr-ai',
        title: 'HR + AI',
        shortDescription: 'AI for HR functions — engineered with Equality Act and EU AI Act high-risk system obligations in mind.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'Equality Act 2010 · EU AI Act Annex III',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Resume screening (compliance-first)', description: 'Designed for fairness, transparency and human-in-the-loop, with bias monitoring.' },
          { title: 'Internal mobility matching', description: 'Skills graphs that surface opportunities across the organisation.' },
          { title: 'Employee Q&A', description: 'RAG over HR knowledge base, policies and benefits.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'finance-ai',
        title: 'Finance + AI',
        shortDescription: 'AP automation, AR optimisation and forecasting — embedded in finance workflows.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'AP automation', description: 'Invoice OCR, three-way match, approval routing.' },
          { title: 'Cash flow forecasting', description: 'Predictive analytics with LLM-augmented narrative.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'legal-ai',
        title: 'Legal + AI',
        shortDescription: 'Contract review, regulatory monitoring and discovery support.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Contract review', description: 'Clause extraction, redlining, risk flagging.' },
          { title: 'Regulatory monitoring', description: 'Alerts for changes in laws relevant to your business.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'compliance-ai',
        title: 'Compliance + AI',
        shortDescription: 'Control testing automation, regulatory change management, audit preparation.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Control testing', description: 'Evidence collection and attestation automation.' },
          { title: 'Audit preparation', description: 'Evidence pack generation for ISO, SOC 2 and regulatory audits.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== GRC =====
  {
    id: 'grc',
    title: 'Governance, Risk & Compliance',
    icon: ShieldCheckIcon,
    subsections: [
      {
        id: 'gap-analysis',
        title: 'Gap Analysis & Maturity Assessment',
        shortDescription: 'Where you are vs where you need to be, with a prioritised remediation roadmap.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Standards-aligned', description: 'Assessment against ISO 27001:2022, NIST CSF 2.0, or your chosen framework.' },
          { title: 'Prioritised roadmap', description: 'Risk-ranked, time-boxed actions you can execute.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'risk-assessment',
        title: 'Risk Assessment & Risk Register',
        shortDescription: 'Build the risk register that auditors and boards expect to see.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Information security risk', description: 'Aligned with ISO 27005:2022.' },
          { title: 'Operational risk', description: 'Aligned with UK regulator expectations for relevant sectors.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'dpo-as-service',
        title: 'DPO-as-a-Service',
        shortDescription: 'Outsourced Data Protection Officer aligned with UK GDPR and DPA 2018.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'UK GDPR · DPA 2018',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Independent oversight', description: 'An outsourced DPO acting as your contact point for the ICO and for the people whose data you hold.' },
          { title: 'DSAR & breach handling', description: 'Process design and operational support for data subject requests and breaches.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'internal-audit',
        title: 'Internal Audit',
        shortDescription: 'Pre-certification dry-runs and ongoing internal audit programmes for ISO standards.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Independent audit', description: 'Internal audits against ISO 27001 and related standards, run separately from the people who built the controls.' },
          { title: 'Findings management', description: 'Structured non-conformity reporting and remediation tracking.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== ISO + COMPLIANCE FRAMEWORKS =====
  {
    id: 'iso-compliance',
    title: 'ISO & Compliance Frameworks',
    icon: DocumentCheckIcon,
    subsections: [
      {
        id: 'iso-27001',
        title: 'ISO/IEC 27001:2022',
        shortDescription: 'Information Security Management System — implementation, certification support, surveillance.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'ISO/IEC 27001:2022',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Fixed-fee implementation', description: 'Predictable scope, predictable cost, predictable timeline.' },
          { title: 'Certification body coordination', description: 'The certificate is issued by a UKAS-accredited certification body, not by us. We prepare you and coordinate the audit.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'iso-42001',
        title: 'ISO/IEC 42001:2023 (AI Management)',
        shortDescription: 'The AI management system standard: policies, risk assessment and controls for the AI you build or use.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'ISO 42001 · NIST AI RMF · EU AI Act',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'AI governance, end to end', description: 'From principles to operational controls.' },
          { title: 'Cross-mapped', description: 'Bridges ISO 42001 with NIST AI RMF and EU AI Act obligations.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'iso-27701-privacy',
        title: 'ISO/IEC 27701 (Privacy)',
        shortDescription: 'Privacy Information Management System extending ISO 27001 with GDPR alignment.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'GDPR-mapped controls', description: 'Direct mapping to UK GDPR and EU GDPR requirements.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'iso-22301-bcm',
        title: 'ISO 22301 (Business Continuity)',
        shortDescription: 'Business Continuity Management System for resilience and DORA alignment.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'BC/DR planning', description: 'Plans, exercises and reviews aligned to ISO 22301.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'soc-2',
        title: 'SOC 2 Type I & II',
        shortDescription: 'For UK firms selling to the United States — readiness, evidence and CPA coordination.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'AICPA · SOC 2 Trust Services',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Type I readiness', description: 'Get audit-ready with the controls and evidence in place.' },
          { title: 'Type II observation', description: 'Six-month operating effectiveness support.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'gdpr-uk-gdpr',
        title: 'GDPR & UK GDPR',
        shortDescription: 'Compliance programmes for organisations handling personal data in the UK and EU.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'UK GDPR · EU GDPR · DPA 2018',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'DPIA and ROPA', description: 'Article 30 records and impact assessments.' },
          { title: 'International transfers', description: 'UK IDTA, EU SCC and addendum mechanisms.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== RISK & RESILIENCE (NIS2 + DORA + TPRM) =====
  {
    id: 'risk-resilience',
    title: 'NIS2 · DORA · Supply Chain Risk',
    icon: ScaleIcon,
    subsections: [
      {
        id: 'nis2-readiness',
        title: 'NIS2 Readiness',
        shortDescription: 'Gap assessment and implementation for the NIS2 Directive — applicable to UK firms with EU operations.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'EU Directive 2022/2555',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Gap assessment', description: 'NIS2 measures mapped against your current posture.' },
          { title: 'Full implementation', description: 'Governance, technical controls, supply chain, incident handling.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'dora-readiness',
        title: 'DORA Readiness',
        shortDescription: 'Digital Operational Resilience Act compliance for financial entities and ICT third-party providers.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'EU Regulation 2022/2554',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Five pillars', description: 'ICT risk, incident reporting, resilience testing, third-party risk, information sharing.' },
          { title: 'TPP register', description: 'ICT third-party provider register and contractual remediation.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'tlpt-testing',
        title: 'TLPT Readiness',
        shortDescription: 'Preparation for DORA threat-led penetration testing: scoping, governance and remediation. The test itself is run by qualified external testers under the authority\'s oversight.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'TIBER-EU · DORA',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'TIBER-EU aligned preparation', description: 'Scope, control team and remediation planned the way the TIBER-EU framework expects.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'tprm-programme',
        title: 'Third-Party Risk Management',
        shortDescription: 'Vendor risk programme design and operations — driven by GDPR, ISO, NIS2, DORA and SOC 2.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Programme design', description: 'Framework, tier classification, governance.' },
          { title: 'Continuous monitoring', description: 'Vendor reassessment cadence and alert response.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'operational-resilience-uk',
        title: 'UK Operational Resilience',
        shortDescription: 'Bank of England SS1/21 important business services and resilience scenarios.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'PRA SS1/21 · FCA PS21/3',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Important business services', description: 'Mapping, impact tolerance setting, scenario testing.' },
          { title: 'Self-assessment', description: 'Annual self-assessment artefacts ready for PRA / FCA review.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== AI SECURITY (cross-cutting AI + Cyber) =====
  {
    id: 'ai-security',
    title: 'AI Security & Red Teaming',
    icon: BugAntIcon,
    subsections: [
      {
        id: 'ai-system-assessment',
        title: 'AI System Security Assessment',
        shortDescription: 'Threat modelling and security review of your production AI systems.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'OWASP Top 10 LLM · MITRE ATLAS',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'OWASP Top 10 for LLM', description: 'Mapped against the latest community standard.' },
          { title: 'MITRE ATLAS mapping', description: 'Adversarial threat landscape analysis.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'ai-red-teaming',
        title: 'AI Red Teaming',
        shortDescription: 'Adversarial testing of LLMs and AI applications — prompt injection, jailbreaks, data leakage.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Coordinated testing', description: 'Performed in collaboration with your team — no surprises.' },
          { title: 'Vulnerability report + PoCs', description: 'Detailed findings with reproducible proofs of concept.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'rag-security-review',
        title: 'RAG & Knowledge Base Security',
        shortDescription: 'Security review of retrieval-augmented systems built on corporate documents.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Embedding store hardening', description: 'Reviewed against unauthorised retrieval and poisoning.' },
          { title: 'Output sanitisation', description: 'Indirect prompt injection defences.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'agentic-ai-security',
        title: 'Agentic AI Security',
        shortDescription: 'Tool authorisation, sandbox escape testing and privilege analysis for autonomous agents.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Authorisation testing', description: 'Boundary checks for tool access and impersonation.' },
          { title: 'Plan injection', description: 'Adversarial testing of agentic plans and reasoning.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== LOCAL AI STACK =====
  {
    id: 'local-ai',
    title: 'Local AI Stack',
    icon: ServerIcon,
    subsections: [
      {
        id: 'lean-tier-mac-studio',
        title: 'Lean Tier — Apple Silicon',
        shortDescription: 'Mac Studio M-series single-node deployment for 5–20 concurrent users. Fast to deploy, fully private.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'Apple Silicon · Ollama · Llama 3.3',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Private by design', description: 'Models, vector store and UI all on hardware you own.' },
          { title: 'Predictable cost', description: 'One-time hardware investment plus implementation and support.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'production-tier-gpu',
        title: 'Production Tier — GPU Server',
        shortDescription: 'NVIDIA H100 / H200 single-server deployment for 50–200 concurrent users.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'NVIDIA · vLLM · Mixtral',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Production-grade inference', description: 'High throughput, low latency, professional MLOps.' },
          { title: 'Enterprise SSO', description: 'Integrated with your identity provider.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'enterprise-tier-cluster',
        title: 'Enterprise Tier — Cluster',
        shortDescription: 'Multi-node HGX cluster for 500+ users, fine-tuned models and agentic workloads.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'NVIDIA HGX · InfiniBand',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Scaled inference', description: 'Distributed serving across multiple nodes.' },
          { title: 'Fine-tuning', description: 'LoRA adapters for your domain-specific use cases.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'private-cloud-bedrock',
        title: 'Private Cloud — Bedrock / Azure',
        shortDescription: 'AWS Bedrock private endpoints, Azure OpenAI dedicated, GCP Vertex AI private.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'AWS Bedrock · Azure OpenAI · GCP Vertex',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'No on-prem requirement', description: 'Data residency in your cloud account, not your data centre.' },
          { title: 'Multi-cloud agnostic', description: 'We are not tied to any single hyperscaler.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== ERP & BUSINESS APPLICATIONS =====
  {
    id: 'erp',
    title: 'ERP & Business Applications',
    icon: CircleStackIcon,
    subsections: [
      {
        id: 'claris-filemaker-erp',
        title: 'Claris FileMaker ERP',
        shortDescription: 'Custom ERP and business applications built on Claris FileMaker: projects, operations, compliance and reporting in one auditable system.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'Claris FileMaker · FileMaker Server · Data API',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Bespoke ERP design', description: 'Projects, operations, GRC and reporting modelled to how your business actually works.' },
          { title: 'Server, API and integrations', description: 'FileMaker Server, Data API and integrations with the systems you already run.' },
          { title: 'Own your platform', description: 'A system you own and can audit, not a per-seat subscription you rent.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'erp-consulting-migration',
        title: 'ERP Consulting & Migration',
        shortDescription: 'Independent, platform-neutral advice on ERP selection and migration, including NetSuite and other systems.',
        fullDescription: COMING_SOON_DESC,
        techBadge: 'NetSuite · Claris FileMaker · Data migration',
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Platform-neutral assessment', description: 'We help you choose the right fit, then migrate you to or from NetSuite and other platforms.' },
          { title: 'Clean data migration', description: 'Validated migration with a documented cutover and no surprises.' },
          { title: 'Private by default', description: 'Where a bespoke, auditable ERP suits you best, we build it on Claris FileMaker.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'business-systems-support',
        title: 'Support & Continuous Improvement',
        shortDescription: 'Ongoing support, enhancements and continuous improvement for your business systems.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Named support', description: 'A retainer with defined response times and a practitioner who knows your build.' },
          { title: 'Continuous improvement', description: 'Enhancements and new modules as your operations evolve.' }
        ],
        image: placeholderImage,
      }
    ]
  },

  // ===== HR SUPPORT =====
  {
    id: 'hr-support',
    title: 'HR Support',
    icon: UsersIcon,
    subsections: [
      {
        id: 'hr-advisory',
        title: 'HR Advisory & Documentation',
        shortDescription: 'Practical HR support for small and growing teams: contracts, policies and handbooks that keep you compliant.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Contracts and policies', description: 'Employment contracts, handbooks and policies aligned with UK employment law.' },
          { title: 'Day-to-day advice', description: 'A sounding board for the HR questions that come up as you grow.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'hr-onboarding',
        title: 'Onboarding & Offboarding',
        shortDescription: 'Structured onboarding and offboarding, done properly and on time.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Joiner and leaver processes', description: 'Right-to-work checks, documentation and a consistent experience.' },
          { title: 'Secure by default', description: 'Access provisioning and de-provisioning coordinated with IT and security.' }
        ],
        image: placeholderImage,
      },
      {
        id: 'hr-payroll-benefits',
        title: 'Payroll & Benefits Coordination',
        shortDescription: 'Coordination of payroll, pensions and benefits with your providers.',
        fullDescription: COMING_SOON_DESC,
        implementationPlan: placeholderImpl,
        features: [
          { title: 'Payroll coordination', description: 'We work with your payroll provider so people are paid correctly and on time.' },
          { title: 'Pensions and benefits', description: 'Auto-enrolment and benefits administration coordinated with your providers; the employer duties stay with you.' }
        ],
        image: placeholderImage,
      }
    ]
  }
];
