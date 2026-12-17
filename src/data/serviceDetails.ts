// Full copy for the service pages (/services/<id>/): an introduction, what you get and common questions.
// Only services with real copy are listed; the others show their card content until theirs is written.
// Rules for this copy: British English; no certification, membership or figure we cannot evidence; every legal
// statement general and checkable (the FAQ answers mark the duty, not advice for a given organisation).
// The FAQs are also published as FAQPage structured data on the same page, so they must stay visible there.
import { SERVICES_MENU } from './menuData';
import { HIDDEN_SERVICES } from './serviceGuide';

export interface ServiceDetail {
  intro: string[];
  deliverables: string[];
  steps: { title: string; description: string }[]; // replaces the generic four steps on the page
  faqs: { q: string; a: string }[];
}

const DETAILS: Record<string, ServiceDetail> = {
  'vulnerability-review': {
    intro: [
      'A vulnerability review is the quickest honest answer to "how exposed are we?". We look at what an attacker can see and reach from the internet today, check the settings that matter most in your email and cloud accounts, and turn what we find into a short plan your team or IT provider can act on.',
      'It suits organisations that have never had a security check, that are preparing for Cyber Essentials, or that want an independent view of what their IT provider has set up.',
    ],
    deliverables: [
      'A written report in plain English, with every finding ranked by risk',
      'A 90-day plan: what to fix first, who owns it and how to check it is done',
      'A call to walk through the results with you and your IT provider',
    ],
    steps: [
      { title: "Scope and authorisation", description: "We agree what is in scope, when we check and who to call, and you sign the authorisation." },
      { title: "Review", description: "We scan what is exposed to the internet and check the key settings in your email, cloud and admin accounts." },
      { title: "Report and plan", description: "You get the findings ranked by risk and a 90-day plan with owners." },
      { title: "Walk-through", description: "We go through the results with you and your IT provider and answer questions." },
    ],
    faqs: [
      { q: 'Is this a penetration test?', a: 'No. A vulnerability review finds known weaknesses and risky settings using scanning and configuration checks. A penetration test goes further and tries to exploit weaknesses by hand. If the review shows that a penetration test is worth it, we will say where and why.' },
      { q: 'Will it disrupt our systems?', a: 'The checks are designed to be safe for live systems, and we agree the scope, timing and contacts in writing before anything starts. Nothing is scanned without your signed authorisation.' },
      { q: 'What do you need from us?', a: 'A signed scope and authorisation, read-only access to the admin settings we agree to review, and a contact in your team or at your IT provider.' },
    ],
  },
  'security-retainer': {
    intro: [
      'Most organisations of 10 to 250 people do not need a full-time security team, but they do need someone who checks the basics every month and is there when something goes wrong. The retainer gives you a named security lead who does exactly that.',
      'Each month we check backups, access, patching and data protection records, and send a one-page report: what we checked, what changed and what needs a decision from you. What is included, the response times and what falls outside the retainer are written into the contract.',
    ],
    deliverables: [
      'A named security lead and an agreed contact route',
      'Monthly checks and a one-page report',
      'A vulnerability review twice a year, with findings tracked to closure',
      'A short security session for staff every six months',
      'First response and coordination if you have an incident, during agreed hours',
    ],
    steps: [
      { title: "Onboarding", description: "We learn your systems, suppliers and risks, and agree contacts and response hours." },
      { title: "Monthly checks", description: "Backups, access, patching and data protection records, every month." },
      { title: "One-page report", description: "What we checked, what changed and what needs your decision." },
      { title: "When something happens", description: "First response and coordination during the agreed hours." },
    ],
    faqs: [
      { q: 'How is this different from a virtual CISO?', a: 'A virtual CISO is senior leadership: strategy, board reporting and the security programme. The retainer is hands-on routine care for smaller organisations. Some clients start with the retainer and add virtual CISO time as they grow.' },
      { q: 'Do you replace our IT provider?', a: 'No. We check and advise; your IT provider or team keeps running your systems. We work with them and give them clear, prioritised actions.' },
      { q: 'Does it help with Cyber Essentials?', a: 'Yes. The monthly checks follow the same controls as Cyber Essentials, so staying certified each year becomes routine rather than a scramble.' },
    ],
  },
  'cyber-essentials-plus': {
    intro: [
      'Cyber Essentials is the UK Government-backed scheme that checks five basic controls: firewalls, secure configuration, user access control, malware protection and security update management. Cyber Essentials Plus adds an independent technical audit of the same controls. Many public sector contracts, and a growing number of private ones, ask for it.',
      'We prepare you for both: we check your devices, cloud services and accounts against the requirements, fix the gaps with you or your IT provider, and stay with you through the assessment. The certificate itself is issued by an IASME-licensed certification body, not by us.',
    ],
    deliverables: [
      'A readiness check against the current Cyber Essentials requirements',
      'A remediation list with owners, and help closing the gaps',
      'Support through the self-assessment and, for Plus, the technical audit',
      'A reminder and a light re-check before renewal each year',
    ],
    steps: [
      { title: "Readiness check", description: "We compare your devices, cloud services and accounts with the current requirements." },
      { title: "Fix the gaps", description: "We work through the remediation list with you or your IT provider." },
      { title: "Assessment", description: "We support you through the self-assessment and, for Plus, the technical audit by the certification body." },
      { title: "Renewal", description: "A reminder and a light re-check before your certificate is due each year." },
    ],
    faqs: [
      { q: 'What is the difference between Cyber Essentials and Cyber Essentials Plus?', a: 'Cyber Essentials is a verified self-assessment. Cyber Essentials Plus covers the same controls but adds hands-on technical testing of a sample of your devices by the certification body.' },
      { q: 'Do you issue the certificate?', a: "No. Certificates are issued by certification bodies licensed by IASME, the NCSC's Cyber Essentials partner. We prepare you and support you through the assessment." },
      { q: 'How long does a certificate last?', a: 'A Cyber Essentials certificate is valid for 12 months, so it has to be renewed every year to stay current.' },
    ],
  },
  'penetration-testing': {
    intro: [
      'A penetration test is an authorised, simulated attack on your web applications, networks or cloud set-up. Unlike an automated scan, testers try to chain weaknesses together the way a real attacker would, and show you what could actually happen.',
      'Every test runs under a signed scope and written authorisation, as the Computer Misuse Act 1990 requires. Where a contract asks for a CREST or CHECK accredited tester, we arrange one and manage the work for you.',
    ],
    deliverables: [
      'A scope and rules of engagement agreed in writing',
      'A report with each finding, its risk and how to fix it',
      'A summary for management and a technical section for your developers or IT provider',
      'A re-test of the fixes, if agreed in the scope',
    ],
    steps: [
      { title: "Scope", description: "We agree targets, timing, exclusions and emergency contacts, and you sign the authorisation." },
      { title: "Test", description: "Testers look for weaknesses and try to chain them as an attacker would." },
      { title: "Report", description: "Each finding with its risk and fix, plus a summary for management." },
      { title: "Re-test", description: "We check the fixes, if agreed in the scope." },
    ],
    faqs: [
      { q: 'How often should we test?', a: 'Usually once a year, and after major changes such as a new application, a cloud migration or a merger. Some contracts and standards set their own frequency.' },
      { q: 'Do we need a penetration test or a vulnerability review?', a: 'If you have never had a security check, start with a vulnerability review: it is quicker and finds the common problems. A penetration test makes most sense once the basics are in place, or when a client or regulator asks for one.' },
      { q: 'Will testing take our systems down?', a: 'Tests are planned to avoid disruption: we agree timing, exclusions and emergency contacts in advance, and can test outside business hours.' },
    ],
  },
  'sovereign-ai': {
    intro: [
      'Many teams already paste contracts, case notes or client data into public AI tools. Sovereign AI gives them the same kind of help (searching documents, drafting replies, summarising files) on a system that runs on a machine in your office or in a UK-hosted environment you control.',
      "Your documents are not sent to a public AI service and are not used to train anyone's models. Each person sees only what their role allows, and use is logged for your audits. We agree in writing which data may go where, and complete a data protection impact assessment where personal data is involved.",
    ],
    deliverables: [
      'A short discovery of the tasks and documents that matter most',
      'A pilot on one process or set of documents, with a clear go or no-go',
      'Access by person and team, with a usage log',
      'A data protection impact assessment where personal data is involved, and a simple policy for staff',
    ],
    steps: [
      { title: "Discovery", description: "We find the tasks and documents where private AI saves the most time." },
      { title: "Pilot", description: "One process or set of documents, with access controls and logging from day one." },
      { title: "Go or no-go", description: "We review the results with you before any wider roll-out." },
      { title: "Roll-out", description: "More teams and documents, with a data protection impact assessment and a staff policy." },
    ],
    faqs: [
      { q: 'Where does the AI actually run?', a: 'Either on hardware in your office or in a cloud environment hosted in the UK under your own account. We agree the option with you before the pilot.' },
      { q: 'Is it as good as the public AI tools?', a: 'For searching, summarising and drafting from your own documents, current open models do this well. For other tasks we are clear about the trade-offs during the pilot, before you commit.' },
      { q: 'Does this help with UK GDPR and the EU AI Act?', a: 'Keeping data in your environment, controlling access and logging use make it much easier to show UK GDPR compliance. If you offer AI to customers in the EU, we also map your use against the EU AI Act.' },
    ],
  },
  'incident-response': {
    intro: [
      'When something goes wrong (ransomware, a compromised mailbox, a lost laptop with client data) the first hours decide how much it costs. Incident response gives you a plan before it happens and named contacts when it does.',
      "We write or review your incident response plan, rehearse it with tabletop exercises and, under a retainer, coordinate the response: containment, evidence, communication and reporting duties such as the ICO's 72-hour deadline for notifiable personal data breaches. Response hours and times are agreed in writing.",
    ],
    deliverables: [
      'An incident response plan and playbooks for the most likely incidents',
      'Tabletop exercises for leadership and IT',
      'A retainer with named contacts and agreed response hours',
      'A post-incident review with lessons and actions',
    ],
    steps: [
      { title: "Plan", description: "We write or review your incident response plan and playbooks." },
      { title: "Rehearse", description: "Tabletop exercises for leadership and IT find the gaps safely." },
      { title: "Respond", description: "Under a retainer, we coordinate containment, evidence, communication and reporting." },
      { title: "Review", description: "A post-incident review turns lessons into actions." },
    ],
    faqs: [
      { q: 'Do we have to report a breach to the ICO?', a: "A personal data breach that is likely to result in a risk to people's rights and freedoms must be reported to the ICO within 72 hours of becoming aware of it. We help you decide quickly and prepare the report." },
      { q: 'Can you help if we have no retainer?', a: 'Get in touch as early as you can. Without a retainer we cannot guarantee availability, but we will help where we can or point you to someone who can.' },
      { q: 'What is a tabletop exercise?', a: 'A guided discussion of a realistic scenario, such as ransomware on a Monday morning, where your team walks through who does what. It finds gaps in the plan without any risk to your systems.' },
    ],
  },
  'gdpr-uk-gdpr': {
    intro: [
      'UK GDPR and the Data Protection Act 2018 set the rules for how you collect, use and protect personal data; EU GDPR can also apply if you offer services to people in the EU. Most organisations know the principles but struggle with the evidence: records, notices, contracts and decisions written down.',
      'We review what personal data you hold and why, close the gaps, and leave you with documents your team can keep up to date: records of processing, privacy notices, data protection impact assessments, processor contracts and a breach procedure.',
    ],
    deliverables: [
      'A data map and records of processing',
      'Privacy notices and a cookie review for your website',
      'DPIA templates and help with the first ones',
      'Processor contracts checked, and a breach and rights-request procedure',
    ],
    steps: [
      { title: "Discover", description: "We map what personal data you hold, where it goes and why." },
      { title: "Document", description: "Records of processing, privacy notices and a lawful basis for each use." },
      { title: "Fix", description: "Processor contracts, DPIAs, retention and security gaps closed." },
      { title: "Keep current", description: "Simple procedures for breaches and rights requests, and a yearly review." },
    ],
    faqs: [
      { q: 'Does UK GDPR still apply after Brexit?', a: 'Yes. UK GDPR and the Data Protection Act 2018 apply in the UK. If you offer goods or services to people in the EU, EU GDPR can apply too.' },
      { q: 'Do we need a Data Protection Officer?', a: 'Public authorities, and organisations whose core activities involve large-scale monitoring or large-scale special category data, must appoint one. Others may choose to. If you need one, our outsourced DPO service covers it.' },
      { q: 'Do we have to pay the ICO?', a: "Most organisations that process personal data must pay the ICO data protection fee every year, unless they are exempt. The ICO's online self-assessment tells you whether you need to pay and which tier applies." },
    ],
  },
  'iso-27001': {
    intro: [
      'ISO/IEC 27001 is the international standard for an information security management system: the policies, risk assessments, controls and reviews that show you manage security on purpose, not by luck. Larger clients and public bodies often ask suppliers for it.',
      'We implement it with you at a pace your team can sustain, run the internal audit and coordinate the certification audit. The certificate is issued by a UKAS-accredited certification body, not by us.',
    ],
    deliverables: [
      'A gap analysis against ISO/IEC 27001:2022',
      'Risk assessment, Statement of Applicability and core policies',
      'An internal audit before certification',
      'Coordination with a UKAS-accredited certification body',
    ],
    steps: [
      { title: "Gap analysis", description: "We compare what you do today with ISO/IEC 27001:2022." },
      { title: "Implement", description: "Risk assessment, Statement of Applicability, policies and controls at a pace your team can sustain." },
      { title: "Internal audit", description: "An independent internal audit before the certification body arrives." },
      { title: "Certification", description: "We coordinate the audit with a UKAS-accredited certification body." },
    ],
    faqs: [
      { q: 'How long does certification take?', a: 'It depends on your size and starting point. Many small and medium organisations take several months from the gap analysis to the certification audit.' },
      { q: 'Is ISO 27001 the same as Cyber Essentials?', a: 'No. Cyber Essentials checks five technical controls. ISO 27001 is a full management system covering risk, people, suppliers and continual improvement. Many organisations hold both.' },
      { q: 'Who issues the certificate?', a: 'An independent certification body accredited by UKAS. We prepare you and coordinate the audit, but we do not certify.' },
    ],
  },
};

// Every entry must be a real service that the site shows.
const known = new Set(SERVICES_MENU.flatMap((s) => s.subsections.map((sub) => sub.id)));
for (const id of Object.keys(DETAILS)) {
  if (!known.has(id)) throw new Error(`serviceDetails: unknown service "${id}"`);
  if (HIDDEN_SERVICES.has(id)) throw new Error(`serviceDetails: service "${id}" is hidden`);
}

export const detailsFor = (id: string): ServiceDetail | undefined => DETAILS[id];
