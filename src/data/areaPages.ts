// File: src/data/areaPages.ts
// One page per service area (/services/<slug>/). The services, their order and what is hidden come from
// serviceGuide.ts; the facts come from menuData.ts and catalog.ts, rewritten here for reading.
// Rules: British English, no invented clients, numbers or credentials. We prepare clients for
// certification; certificates and reports are issued by third parties, never by us.
// Slugs must not collide with the old /services/<section>/ redirect pages (menuData section ids):
// validateAreaPages() fails the build if one does.

import { PAUSED_SERVICES } from './paused';

// While Cyber Essentials Plus is paused (paused-services.json), these pages do not offer it. Its copy comes back with it.
const CE_ON = !PAUSED_SERVICES.has('cyber-essentials-plus');

export type AreaPoint = { title: string; text: string };
export type AreaServiceCopy = { lead: string; what: AreaPoint[] };

export type AreaPage = {
  id: string; // area id in serviceGuide.ts AREAS
  slug: string; // /services/<slug>/
  title: string; // <title>, 60 characters at most
  description: string; // meta description, 155 characters at most
  h1: string;
  intro: string[];
  services: Record<string, AreaServiceCopy>;
  cta: { heading: string; text: string };
};

export const AREA_PAGES: AreaPage[] = [
  {
    id: 'cyber',
    slug: 'cyber-security',
    title: 'Cyber Security Consultancy, Brighton & UK | StackSolver UK',
    description: CE_ON
      ? 'Cyber security consultancy in Brighton, working across the UK: Cyber Essentials preparation, penetration testing, vCISO, incident response and training.'
      : 'Cyber security consultancy in Brighton, working across the UK: vulnerability reviews, penetration testing, vCISO, incident response and staff training.',
    h1: 'Cyber security consultancy for UK organisations',
    intro: [
      'Cyber security is our specialty and the base of everything else we do. We are a Brighton-based consultancy working with organisations across the United Kingdom, Europe and the United States, mostly in regulated industries where a client, a tender or a regulator expects evidence that security is under control.',
      'This page is for owners, directors and IT leads who need one of three things: to meet a security requirement they have been given, to find out how exposed they really are, or to have someone senior take responsibility for security without hiring a full-time CISO. Each service below explains what we do and when it fits.',
      ...(CE_ON
        ? ['One point up front: we do not issue certificates. For Cyber Essentials and Cyber Essentials Plus, the certificate comes from an IASME-licensed Certification Body. Our job is to get you ready and to stay with you through the assessment.']
        : []),
    ],
    services: {
      'vulnerability-review': {
        lead: 'A practical first step: we review your internet-facing systems, cloud accounts and devices and give you a ranked 90-day plan. It is not a penetration test.',
        what: [
          { title: 'Signed scope first', text: 'Nothing is scanned until you sign the scope and written authorisation (Computer Misuse Act 1990).' },
          { title: 'What we review', text: 'Internet-facing services, Microsoft 365 or Google Workspace settings, devices, backups and admin accounts.' },
          { title: 'A plan you can act on', text: 'Findings ranked by risk, with who fixes what in the next 90 days.' },
        ],
      },
      'security-retainer': {
        lead: 'For organisations of 10 to 250 people: a named security lead, monthly checks and a one-page report, with what is included agreed in writing.',
        what: [
          { title: 'Monthly checks', text: 'Backups, access, patching and data protection records, every month.' },
          { title: 'One-page report', text: 'What we checked, what changed and what needs a decision from you.' },
          { title: 'Vulnerability review twice a year', text: 'With the findings tracked to closure.' },
          { title: 'First response to an incident', text: 'A named contact during agreed hours, and a plan to follow.' },
        ],
      },
      'cyber-essentials-plus': {
        lead: 'We prepare you for Cyber Essentials and Cyber Essentials Plus, and keep you compliant all year. Cyber Essentials is a UK Government-backed scheme covering five basic security controls; Plus adds an independent technical audit.',
        what: [
          { title: 'Readiness and remediation', text: 'We check your devices, cloud services and accounts against the five controls and fix the gaps before the assessment, including after a failed audit.' },
          { title: 'Assessment by a licensed body', text: 'The certificate is issued by an IASME-licensed Certification Body, not by us. We prepare you and stay with you through the assessment.' },
          { title: 'Compliant all year', text: 'Patches within 14 days, MFA on every service and regular device checks, with a reminder well before renewal.' },
        ],
      },
      'penetration-testing': {
        lead: 'Independent security testing of your web applications, networks and cloud. A penetration test is an authorised, simulated attack that finds weaknesses before real attackers do.',
        what: [
          { title: 'Web application testing', text: 'An OWASP-aligned assessment of your web platforms and APIs.' },
          { title: 'Infrastructure testing', text: 'Internal and external network testing against modern threat models.' },
          { title: 'Cloud security review', text: 'AWS, Azure and Google Cloud configuration reviewed against the CIS Benchmarks.' },
          { title: 'Written authorisation', text: 'Every test runs under a signed scope and written authorisation. Where a contract requires a CREST or CHECK accredited tester, we arrange one.' },
        ],
      },
      'vciso-retainer': {
        lead: 'Senior security leadership on retainer, without the cost of a full-time hire. A virtual CISO is a part-time Chief Information Security Officer who answers to your board.',
        what: [
          { title: 'Strategic security leadership', text: 'Board-level reporting, ownership of the risk register and engagement with regulators.' },
          { title: 'Programme delivery', text: 'Drives the security roadmap through to implementation, working with our delivery team.' },
          { title: 'A named security lead', text: 'One accountable person who owns your security roadmap and reports to your board.' },
        ],
      },
      'security-architecture': {
        lead: 'Zero Trust, identity, network segmentation and cloud security design, for the moment you are redesigning your network, identity or cloud.',
        what: [
          { title: 'Zero Trust design', text: 'Aligned with NIST SP 800-207 and BeyondCorp principles.' },
          { title: 'Identity and access', text: 'IAM modernisation, passwordless sign-in and FIDO2 security keys.' },
        ],
      },
      'incident-response': {
        lead: 'An incident response retainer with agreed hours, playbooks and tabletop exercises, so an incident is handled by people who have rehearsed it. The work follows NIST SP 800-61 and SANS incident handling practice.',
        what: [
          { title: 'Incident response retainer', text: 'Response hours and times agreed in writing, named contacts and regular drills.' },
          { title: 'Tabletop exercises', text: 'Board, IT and business-line scenarios, facilitated by senior practitioners.' },
        ],
      },
      'security-awareness': {
        lead: 'Phishing simulation, e-learning and culture programmes for organisations where phishing and staff behaviour are the main worry.',
        what: [
          { title: 'Phishing simulation', text: 'Continuous campaigns with detailed analytics.' },
          { title: 'Tailored content', text: 'Modules adapted to your industry and risk profile.' },
        ],
      },
    },
    cta: {
      heading: 'Talk to us about cyber security',
      text: 'Tell us what you have been asked for, or what worries you. We reply within two working days with a clear next step.',
    },
  },
  {
    id: 'governance',
    slug: 'governance',
    title: 'Governance, Audit & DPO Consultancy, UK | StackSolver UK',
    description:
      'Governance consultancy in Brighton and across the UK: gap analysis against ISO 27001 or NIST CSF, internal audit before certification, DPO-as-a-Service.',
    h1: 'Governance consultancy: know where you stand',
    intro: [
      'Governance is how a board knows that security and data protection are under control, and how it shows that to customers, auditors and regulators. Most organisations that come to us are not starting from zero. They have policies and some controls, but no clear picture of how far they are from the standard they are asked for, or of who is accountable for closing the gap.',
      'We work from Brighton with organisations across the United Kingdom, Europe and the United States, mainly in regulated industries: technology, professional services, financial services, healthcare and corporate services. The services in this area give you a baseline you can plan against, an independent check before the certification body arrives, and statutory data protection oversight if the law requires it.',
      'Where the board wants ongoing senior oversight of security, our Virtual CISO service works alongside this area. It is described on the Cyber Security page.',
    ],
    services: {
      'gap-analysis': {
        lead: 'Where you are against where you need to be, with a prioritised remediation roadmap. It is the usual first step when you do not know where you stand, and it turns a vague concern into a list of actions with owners.',
        what: [
          { title: 'Standards-aligned', text: 'Assessment against ISO/IEC 27001:2022, NIST CSF 2.0 or the framework you have chosen.' },
          { title: 'Prioritised roadmap', text: 'Actions ranked by risk and time-boxed, written so your own team can carry them out.' },
        ],
      },
      'internal-audit': {
        lead: 'Pre-certification dry runs and ongoing internal audit programmes for ISO standards. An internal audit checks that your management system works as written, before the certification body arrives.',
        what: [
          { title: 'Independent audit', text: 'Internal audits against ISO 27001 and related standards, run separately from the people who built the controls.' },
          { title: 'Findings management', text: 'Structured non-conformity reporting, with remediation tracked through to closure.' },
        ],
      },
      'dpo-as-service': {
        lead: 'An outsourced Data Protection Officer aligned with UK GDPR and the Data Protection Act 2018. UK GDPR requires some organisations to appoint one; others choose to, so that someone independent oversees data protection.',
        what: [
          { title: 'Independent oversight', text: 'An outsourced DPO who acts as your contact point for the ICO and for the people whose data you hold.' },
          { title: 'DSAR and breach handling', text: 'Process design and day-to-day support for data subject access requests and personal data breaches.' },
        ],
      },
    },
    cta: {
      heading: 'Find out where you stand',
      text: 'Tell us which standard or obligation is in front of you. We reply within two working days with a clear next step.',
    },
  },
  {
    id: 'risk',
    slug: 'risk',
    title: 'Risk Management Consultancy, Brighton & UK | StackSolver UK',
    description:
      'Risk consultancy in Brighton and across the UK: risk registers, third-party risk, DORA, UK operational resilience, ISO 22301 continuity and TLPT readiness.',
    h1: 'Risk consultancy: registers, suppliers and resilience',
    intro: [
      'Risk work is only useful if the board trusts it and the business can act on it. We help you build a risk register with owners, ratings and treatments, understand the suppliers you depend on, and keep important services running when something goes wrong.',
      'Part of this area is driven by regulation. Financial entities, and the ICT providers that supply them, are subject to the EU Digital Operational Resilience Act (DORA), which has applied since January 2025. Firms regulated by the PRA and the FCA have the UK operational resilience rules. Other organisations simply want a business continuity plan that works on the day.',
      'We are based in Brighton and work with organisations across the United Kingdom, Europe and the United States. The services below can be taken on their own or combined into one programme, starting from the register.',
    ],
    services: {
      'risk-assessment': {
        lead: 'The risk register that auditors and boards expect to see: a living list of your key risks, with owners, ratings and treatments, kept up to date rather than written once.',
        what: [
          { title: 'Information security risk', text: 'Assessed in line with ISO/IEC 27005:2022.' },
          { title: 'Operational risk', text: 'Assessed in line with what UK regulators expect in the relevant sectors.' },
        ],
      },
      'tprm-programme': {
        lead: 'Design and operation of a vendor risk programme, driven by GDPR, ISO, NIS2, DORA and SOC 2. Third-party risk management is how you assess and monitor the suppliers your business depends on.',
        what: [
          { title: 'Programme design', text: 'Framework, supplier tier classification and governance.' },
          { title: 'Continuous monitoring', text: 'A reassessment cadence for each supplier tier and a defined response when an alert comes in.' },
        ],
      },
      'dora-readiness': {
        lead: 'Compliance with the Digital Operational Resilience Act (EU Regulation 2022/2554) for financial entities and their ICT third-party providers.',
        what: [
          { title: 'The five pillars', text: 'ICT risk management, incident reporting, resilience testing, third-party risk and information sharing.' },
          { title: 'Third-party provider register', text: 'The register of ICT third-party providers, and the contract changes it usually brings to light.' },
        ],
      },
      'operational-resilience-uk': {
        lead: 'Important business services and resilience scenarios under PRA SS1/21 and FCA PS21/3. The rules ask firms to keep important business services within set impact tolerances.',
        what: [
          { title: 'Important business services', text: 'Mapping, impact tolerance setting and scenario testing.' },
          { title: 'Self-assessment', text: 'Annual self-assessment documents ready for PRA or FCA review.' },
        ],
      },
      'iso-22301-bcm': {
        lead: 'A business continuity management system that keeps critical activities running during and after a disruption. ISO 22301 is the standard, and the same work supports DORA alignment.',
        what: [
          { title: 'Business continuity and disaster recovery', text: 'Plans, exercises and reviews aligned to ISO 22301.' },
        ],
      },
      'tlpt-testing': {
        lead: "Preparation for the threat-led penetration testing that DORA requires of significant financial entities. The test itself is run by qualified external testers under the authority's oversight.",
        what: [
          { title: 'TIBER-EU aligned preparation', text: 'Scope, control team and remediation planned the way the TIBER-EU framework expects.' },
        ],
      },
    },
    cta: {
      heading: 'Talk to us about risk and resilience',
      text: 'Tell us what your board, your regulator or your clients are asking for. We reply within two working days with a clear next step.',
    },
  },
  {
    id: 'compliance',
    slug: 'compliance',
    title: 'ISO 27001, SOC 2 & GDPR Compliance, UK | StackSolver UK',
    description:
      'Compliance consultancy in Brighton and across the UK: ISO 27001, ISO 27701, SOC 2, UK GDPR and NIS2, with fixed fees where the scope is clear.',
    h1: 'Compliance consultancy for ISO, SOC 2, GDPR and NIS2',
    intro: [
      'Compliance usually arrives from outside. A customer asks for ISO 27001, a US buyer wants a SOC 2 report, or you handle personal data and need GDPR in order. We help you meet the requirement with controls that work day to day, not a folder of documents written for the auditor.',
      'We are clear about roles. ISO certificates are issued by certification bodies, and SOC 2 reports by licensed CPA firms. We prepare you, build the evidence and coordinate with the auditor. Where the scope is clear we work to a fixed fee, so you know the cost before we start.',
      `We are based in Brighton and work with organisations across the United Kingdom, Europe and the United States.${CE_ON ? ' If a client or a tender has asked for Cyber Essentials, that service is on the Cyber Security page.' : ''}`,
    ],
    services: {
      'iso-27001': {
        lead: 'An information security management system to ISO/IEC 27001:2022: implementation, support through certification, and the surveillance audits that follow.',
        what: [
          { title: 'Fixed-fee implementation', text: 'Predictable scope, predictable cost, predictable timeline.' },
          { title: 'Certification body coordination', text: 'The certificate is issued by a UKAS-accredited certification body, not by us. We prepare you and coordinate the audit.' },
        ],
      },
      'iso-27701-privacy': {
        lead: 'A privacy information management system that extends ISO 27001 with GDPR alignment, for organisations that want their privacy work to sit inside the same management system as security.',
        what: [
          { title: 'GDPR-mapped controls', text: 'Controls mapped directly to UK GDPR and EU GDPR requirements.' },
        ],
      },
      'soc-2': {
        lead: 'For UK firms selling to the United States: readiness, evidence and coordination with the CPA firm that issues the SOC 2 report.',
        what: [
          { title: 'Type I readiness', text: 'The controls and evidence in place, so you are ready for the audit.' },
          { title: 'Type II observation', text: 'Support through the six-month period in which operating effectiveness is observed.' },
        ],
      },
      'gdpr-uk-gdpr': {
        lead: 'Compliance programmes for organisations that handle personal data in the UK and the EU, under UK GDPR, EU GDPR and the Data Protection Act 2018.',
        what: [
          { title: 'DPIA and ROPA', text: 'Article 30 records of processing and data protection impact assessments.' },
          { title: 'International transfers', text: 'The UK IDTA, EU Standard Contractual Clauses and the UK addendum.' },
        ],
      },
      'nis2-readiness': {
        lead: 'Gap assessment and implementation for the NIS2 Directive (EU 2022/2555), which can apply to UK firms with EU operations. NIS2 widens the sectors in scope and makes management accountable.',
        what: [
          { title: 'Gap assessment', text: 'NIS2 measures mapped against your current position.' },
          { title: 'Full implementation', text: 'Governance, technical controls, supply chain and incident handling.' },
        ],
      },
    },
    cta: {
      heading: 'Talk to us about compliance',
      text: 'Tell us which standard or law is in front of you, and by when. We reply within two working days with a clear next step.',
    },
  },
  {
    id: 'hr',
    slug: 'hr-recruitment',
    title: 'HR Support for Small Teams, Brighton & UK | StackSolver UK',
    description:
      'Practical HR support from Brighton for small and growing UK teams: contracts, policies, handbooks, onboarding, offboarding, payroll and benefits.',
    h1: 'HR support for small and growing teams',
    intro: [
      'Small and growing teams rarely need a full HR department, but they do need contracts that hold up, policies people can follow, and joiners and leavers handled properly. That is what this area covers: practical HR support, aligned with UK employment law, from a consultancy based in Brighton and working with organisations across the United Kingdom.',
      'It sits next to our security and compliance work for a reason. Onboarding and offboarding are also the moments when access to systems is given and taken away, and HR records hold personal data. We coordinate both with IT and security, so the people side and the control side do not drift apart.',
      'You can start with one piece, such as a handbook or a leaver process, and add the rest when you need it. The work is done by senior practitioners and, where the scope is clear, for a fixed fee.',
    ],
    services: {
      'hr-advisory': {
        lead: 'Practical HR support for small and growing teams: contracts, policies and handbooks that keep you compliant as you grow.',
        what: [
          { title: 'Contracts and policies', text: 'Employment contracts, handbooks and policies aligned with UK employment law.' },
          { title: 'Day-to-day advice', text: 'A sounding board for the HR questions that come up as you grow.' },
        ],
      },
      'hr-onboarding': {
        lead: 'Structured onboarding and offboarding, done properly and on time, so every joiner starts well and every leaver leaves cleanly.',
        what: [
          { title: 'Joiner and leaver processes', text: 'Right-to-work checks, documentation and a consistent experience for each person.' },
          { title: 'Secure by default', text: 'Access provisioning and de-provisioning coordinated with IT and security.' },
        ],
      },
      'hr-payroll-benefits': {
        lead: 'Coordination of payroll, pensions and benefits with the providers you already use.',
        what: [
          { title: 'Payroll coordination', text: 'We work with your payroll provider so people are paid correctly and on time.' },
          { title: 'Pensions and benefits', text: 'Auto-enrolment and benefits administration coordinated with your providers; the employer duties stay with you.' },
        ],
      },
    },
    cta: {
      heading: 'Talk to us about HR support',
      text: 'Tell us the size of your team and what needs sorting first. We reply within two working days with a clear next step.',
    },
  },
  {
    id: 'systems',
    slug: 'business-systems',
    title: 'Business Systems & ERP Consultancy, UK | StackSolver UK',
    description:
      'ERP and business systems consultancy from Brighton: custom Claris FileMaker systems you own, platform-neutral ERP selection and migration, and support.',
    h1: 'Business systems and ERP you can audit',
    intro: [
      'Business systems are where your operations, your data and your controls meet. When the ERP no longer fits, or the business runs on spreadsheets and disconnected tools, evidence becomes hard to produce and risk becomes hard to see.',
      'Our advice is independent and platform-neutral. We do not resell tools we cannot defend and we take no kickbacks, so the recommendation is the one that fits you. Where a bespoke, auditable system suits you best, we build it on Claris FileMaker, and it is yours to own and audit rather than a per-seat subscription you rent.',
      'We are based in Brighton and work with organisations across the United Kingdom, Europe and the United States. Because cyber security is our specialty, access control, audit trails and data protection are part of the design from the start, not added at the end.',
    ],
    services: {
      'sovereign-ai': {
        lead: 'Private AI that runs on a machine in your office or in a UK-hosted environment you control. Your documents are not sent to a public AI service.',
        what: [
          { title: 'Access by person and team', text: 'Each person sees only what their role allows, with a usage log for your audits.' },
          { title: 'Agreed in writing', text: 'We agree in writing which data may go where, and complete a data protection impact assessment where personal data is involved.' },
          { title: 'Start with a pilot', text: 'One process or set of documents first, with a clear go or no-go before you scale.' },
        ],
      },
      'claris-filemaker-erp': {
        lead: 'Custom ERP and business applications built on Claris FileMaker: projects, operations, compliance and reporting in one auditable system.',
        what: [
          { title: 'Bespoke ERP design', text: 'Projects, operations, GRC and reporting, modelled on how your business actually works.' },
          { title: 'Server, API and integrations', text: 'FileMaker Server, the Data API and integrations with the systems you already run.' },
          { title: 'Own your platform', text: 'A system you own and can audit, not a per-seat subscription you rent.' },
        ],
      },
      'erp-consulting-migration': {
        lead: 'Independent, platform-neutral advice on ERP selection and migration, including NetSuite and other systems.',
        what: [
          { title: 'Platform-neutral assessment', text: 'We help you choose the right fit, then migrate you to or from NetSuite and other platforms.' },
          { title: 'Clean data migration', text: 'Validated migration with a documented cutover and no surprises.' },
          { title: 'Private by default', text: 'Where a bespoke, auditable ERP suits you best, we build it on Claris FileMaker.' },
        ],
      },
      'business-systems-support': {
        lead: 'Ongoing support, enhancements and continuous improvement for your business systems, from people who know how they were built.',
        what: [
          { title: 'Named support', text: 'A retainer with defined response times and a practitioner who knows your build.' },
          { title: 'Continuous improvement', text: 'Enhancements and new modules as your operations evolve.' },
        ],
      },
    },
    cta: {
      heading: 'Talk to us about your systems',
      text: 'Tell us what you run today and what is not working. We reply within two working days with a clear next step.',
    },
  },
];

// The method paragraph every area page shows above the engagement steps.
export const AREA_METHOD =
  'Our engagements move through four broad steps, set out in detail on each service page, and are run by senior practitioners: the person you speak to is the person doing the work. There are no rotating account managers, and where the scope is clear we agree a fixed fee before we start. Risk registers, evidence and audit trails are built in from the first week, so the work stands up when someone checks it.';

const BY_ID = new Map(AREA_PAGES.map((p) => [p.id, p]));

export function areaPage(areaId: string): AreaPage {
  const p = BY_ID.get(areaId);
  if (!p) throw new Error(`areaPages: no page for area "${areaId}"`);
  return p;
}

/** Path of an area page, with the trailing slash the site uses everywhere. */
export function areaPath(areaId: string): string {
  return `/services/${areaPage(areaId).slug}/`;
}

/** Build-time guard: every area has a page, slugs are unique and none lands on an old redirect page. */
export function validateAreaPages(areaIds: string[], sectionIds: string[], serviceIds: (areaId: string) => string[]): void {
  const problems: string[] = [];
  for (const id of areaIds) if (!BY_ID.has(id)) problems.push(`area "${id}" has no page`);
  const slugs = AREA_PAGES.map((p) => p.slug);
  slugs.forEach((s, i) => slugs.indexOf(s) !== i && problems.push(`slug "${s}" used twice`));
  slugs.filter((s) => sectionIds.includes(s)).forEach((s) => problems.push(`slug "${s}" collides with a redirect page`));
  for (const p of AREA_PAGES) {
    if (p.title.length > 60) problems.push(`${p.slug}: title is ${p.title.length} characters`);
    if (p.description.length > 155) problems.push(`${p.slug}: description is ${p.description.length} characters`);
    for (const sid of serviceIds(p.id)) if (!p.services[sid]) problems.push(`${p.slug}: no copy for service "${sid}"`);
  }
  if (problems.length) throw new Error(`areaPages: ${problems.join(' · ')}`);
}
