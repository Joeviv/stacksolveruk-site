// Full copy for the service pages (/services/<id>/): an introduction, what you get and common questions.
// Only services with real copy are listed; the others show their card content until theirs is written.
// Rules for this copy: British English; no certification, membership or figure we cannot evidence; every legal
// statement general and checkable (the FAQ answers mark the duty, not advice for a given organisation).
// The FAQs are also published as FAQPage structured data on the same page, so they must stay visible there.
import { SERVICES_MENU } from './menuData';
import { HIDDEN_SERVICES } from './serviceGuide';
import { PAUSED_SERVICES } from './paused';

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
  'vciso-retainer': {
    intro: [
      "A virtual CISO (Chief Information Security Officer) gives you senior security leadership a few days a month, without the cost of a full-time executive. It suits organisations that answer to a board, a regulator or demanding clients, but are not yet large enough for an in-house security leader.",
      "Your virtual CISO owns the security roadmap and the risk register, reports to the board in plain language, and speaks for you with auditors, insurers and clients. Our delivery team then carries out the work the roadmap calls for, so strategy and execution stay joined up.",
    ],
    deliverables: [
      "A security strategy and roadmap tied to your business risks",
      "A risk register the board can read, reviewed every quarter",
      "Board reporting and answers to client and insurer questionnaires",
      "Oversight of suppliers, incidents and audits",
    ],
    steps: [
      { title: "Assess", description: "We review your current controls, risks, obligations and team." },
      { title: "Plan", description: "A prioritised roadmap and a risk register agreed with leadership." },
      { title: "Lead", description: "Regular sessions with your team, board reporting and decisions recorded." },
      { title: "Review", description: "Quarterly review of risks, progress and priorities." },
    ],
    faqs: [
      { q: "How much time does a virtual CISO spend with us?", a: "It is agreed up front in days or hours per month, and can change as your needs change. The scope and response times are written into the contract." },
      { q: "How is this different from the Monthly Security and Compliance Retainer?", a: "The retainer is hands-on routine care for smaller organisations. A virtual CISO is senior leadership: strategy, board reporting and the security programme. Some clients use both." },
    ],
  },
  'security-architecture': {
    intro: [
      "Most breaches start with a stolen password or a system that can reach far more than it needs to. Security architecture designs that risk out: strong identity, least privilege, segmented networks and cloud settings that stay secure as you grow.",
      "We design with Zero Trust principles (as set out in NIST SP 800-207): every request is checked, nothing is trusted just because it is inside the network. That usually means phishing-resistant sign-in such as passkeys or FIDO2 keys, clear admin roles and cloud accounts set up to recognised benchmarks.",
    ],
    deliverables: [
      "A target architecture for identity, network and cloud",
      "A phased plan your IT team or provider can implement",
      "Design reviews of new systems and major changes",
      "Configuration baselines for your cloud accounts",
    ],
    steps: [
      { title: "Understand", description: "We map your users, systems, data and how they connect." },
      { title: "Design", description: "A target architecture with the trade-offs explained." },
      { title: "Plan", description: "A phased roadmap with quick wins first." },
      { title: "Support", description: "Design reviews while your team or provider implements it." },
    ],
    faqs: [
      { q: "Do we have to replace our systems to adopt Zero Trust?", a: "Rarely. Most organisations get there step by step: stronger sign-in first, then admin roles, segmentation and device checks, using what they already run." },
      { q: "Do you implement the changes?", a: "We design and review, and can work alongside your IT team or provider during the changes. We keep design and checking separate from day-to-day running." },
    ],
  },
  'security-awareness': {
    intro: [
      "Phishing remains one of the most common ways attackers get in, and it targets people, not systems. Security awareness helps staff spot a suspicious email, a fake invoice or a caller pretending to be IT, and makes it easy for them to report it.",
      "We run short, practical sessions and realistic phishing simulations tailored to your sector. The aim is a reporting culture, not catching people out: results are used to improve training, never to shame anyone.",
    ],
    deliverables: [
      "Short sessions for staff, and a briefing for leadership",
      "Phishing simulations with clear, anonymised reporting",
      "Content adapted to your sector and the scams it sees",
      "A simple way for staff to report suspicious messages",
    ],
    steps: [
      { title: "Baseline", description: "A first simulation and a short survey show where you stand." },
      { title: "Train", description: "Short sessions on the scams your sector sees most." },
      { title: "Practise", description: "Regular simulations, with instant tips when someone clicks." },
      { title: "Report", description: "Trends for leadership and next steps." },
    ],
    faqs: [
      { q: "Is phishing simulation fair to staff?", a: "Yes, when it is done openly: staff know simulations happen, results are anonymised for reporting, and anyone who clicks gets a short tip, not a reprimand." },
      { q: "How often should training happen?", a: "Short and regular works better than long and rare: a brief session every few months, plus simulations in between." },
    ],
  },
  'gap-analysis': {
    intro: [
      "A gap analysis answers two questions: where do we stand, and what should we fix first? We assess your controls against the framework that matters to you, such as ISO/IEC 27001:2022, NIST CSF 2.0, Cyber Essentials or the NCSC Cyber Assessment Framework.",
      "You get an honest picture and a roadmap ranked by risk and effort, so the board can decide where to invest and your team knows what to do on Monday.",
    ],
    deliverables: [
      "A maturity score per area against your chosen framework",
      "The gaps, ranked by risk and effort",
      "A time-boxed roadmap with owners",
      "A short presentation for leadership",
    ],
    steps: [
      { title: "Scope", description: "We agree the framework, sites and systems in scope." },
      { title: "Assess", description: "Interviews, document review and spot checks of controls." },
      { title: "Prioritise", description: "Gaps ranked by risk, cost and effort." },
      { title: "Present", description: "A roadmap and a leadership briefing." },
    ],
    faqs: [
      { q: "Which framework should we use?", a: "The one your clients, regulator or insurer care about. If none is imposed, ISO/IEC 27001 or NIST CSF 2.0 give a broad picture, and Cyber Essentials covers the technical basics." },
      { q: "Is this an audit?", a: "No. It is an advisory assessment to help you improve. If you need an internal audit before certification, that is a separate service." },
    ],
  },
  'internal-audit': {
    intro: [
      "ISO standards such as ISO/IEC 27001 require internal audits at planned intervals: a check that your management system works as written, before the certification body arrives. Done well, it finds problems while they are still cheap to fix.",
      "We run internal audits independently of the people who built the controls, following the audit guidance in ISO 19011, and report non-conformities clearly so they can be tracked to closure.",
    ],
    deliverables: [
      "An audit programme and plan",
      "Audit reports with non-conformities and observations",
      "A tracker for corrective actions",
      "A pre-certification dry run, if you need one",
    ],
    steps: [
      { title: "Plan", description: "Audit scope, criteria and timetable agreed." },
      { title: "Audit", description: "Interviews, records and evidence sampled against the standard." },
      { title: "Report", description: "Findings graded and explained." },
      { title: "Follow up", description: "Corrective actions checked before the next audit." },
    ],
    faqs: [
      { q: "Can the people who built our ISMS audit it?", a: "ISO/IEC 27001 asks auditors to be objective and impartial, so auditors should not audit their own work. An outside auditor makes that easy to show." },
      { q: "How often do we need an internal audit?", a: "At planned intervals set in your audit programme, usually covering the whole management system at least once in each certification cycle." },
    ],
  },
  'dpo-as-service': {
    intro: [
      "UK GDPR requires some organisations to appoint a Data Protection Officer: public authorities, and those whose core activities involve large-scale monitoring of people or large-scale use of special category data. Others appoint one by choice. An outsourced DPO gives you the expertise and independence the role needs.",
      "Your DPO advises on data protection duties, monitors compliance, advises on data protection impact assessments and is the contact point for the ICO and for the people whose data you hold. The DPO reports to your most senior management and must not have a conflict of interest.",
    ],
    deliverables: [
      "A named DPO and published contact details",
      "Advice on DPIAs, new projects and suppliers",
      "Support with data subject requests and breaches",
      "A yearly report to senior management",
    ],
    steps: [
      { title: "Onboard", description: "We review your processing, records and current procedures." },
      { title: "Appoint", description: "The DPO is named and the ICO and your privacy notice are updated." },
      { title: "Advise and monitor", description: "Ongoing advice and regular compliance checks." },
      { title: "Report", description: "A yearly report to senior management with priorities." },
    ],
    faqs: [
      { q: "Do we need a DPO?", a: "You must appoint one if you are a public authority, or if your core activities involve large-scale regular monitoring of people or large-scale processing of special category or criminal offence data. The ICO publishes guidance to help you decide." },
      { q: "Can a DPO be outsourced?", a: "Yes. UK GDPR allows the DPO to be a member of staff or an external provider, as long as they have the expertise, resources and independence the role needs." },
    ],
  },
  'risk-assessment': {
    intro: [
      "A good risk register is short, current and owned: the risks that could really hurt you, who is responsible for each, how serious they are and what you are doing about them. Boards, auditors and regulators expect to see one, and it drives sensible security spending.",
      "We run the assessment with your team using recognised methods such as ISO/IEC 27005, rate the risks in business terms and build a register you can maintain yourselves.",
    ],
    deliverables: [
      "A risk assessment method that fits your size",
      "A risk register with owners, ratings and treatments",
      "A risk appetite statement for the board to agree",
      "A review cycle your team can keep up",
    ],
    steps: [
      { title: "Identify", description: "Workshops find the assets, threats and weaknesses that matter." },
      { title: "Analyse", description: "Risks rated by likelihood and business impact." },
      { title: "Treat", description: "Owners and treatments agreed for each significant risk." },
      { title: "Review", description: "A regular review cycle, and updates after incidents or changes." },
    ],
    faqs: [
      { q: "How detailed should a risk register be?", a: "Detailed enough to drive decisions, short enough to stay current. For most small and medium organisations, a few dozen well-described risks work better than hundreds." },
      { q: "Does ISO 27001 require a risk assessment?", a: "Yes. ISO/IEC 27001 requires an information security risk assessment and risk treatment process, repeated at planned intervals." },
    ],
  },
  'tprm-programme': {
    intro: [
      "Your security is only as strong as the suppliers that hold your data or run your systems. Third-party risk management, or supplier security checks, makes sure you know who they are, how critical each one is and whether they protect what you entrust to them.",
      "Regulations and standards increasingly expect it: UK GDPR for processors, ISO/IEC 27001 for supplier relationships, and DORA and NIS2 for critical providers in the EU. We set up a proportionate programme and can run it for you.",
    ],
    deliverables: [
      "A supplier inventory, tiered by how critical each one is",
      "Questionnaires and evidence requests proportionate to each tier",
      "Contract clauses for security, breach notice and exit",
      "A reassessment cycle and alerts when a supplier has an incident",
    ],
    steps: [
      { title: "Inventory", description: "We list your suppliers and what each one does for you." },
      { title: "Tier", description: "Suppliers ranked by data, access and business impact." },
      { title: "Assess", description: "Checks and contract terms matched to each tier." },
      { title: "Monitor", description: "Regular reassessment and action when something changes." },
    ],
    faqs: [
      { q: "Do we need to assess every supplier?", a: "No. A tiered approach focuses effort on the suppliers that hold sensitive data or run critical services, with light checks for the rest." },
      { q: "What should a supplier contract cover?", a: "At least the security measures expected, how quickly they must tell you about a breach, your right to evidence or audit, and how you can leave and get your data back." },
    ],
  },
  'dora-readiness': {
    intro: [
      "DORA, the EU Digital Operational Resilience Act, has applied since 17 January 2025 to EU financial entities. It reaches UK firms too: through EU group companies, and through contracts with EU clients when you supply them with ICT services.",
      "We map your obligations across DORA's five areas (ICT risk management, incident reporting, resilience testing, third-party risk and information sharing), close the gaps and prepare the documents EU clients and supervisors ask for, including the register of ICT third-party arrangements.",
    ],
    deliverables: [
      "A DORA gap assessment across the five areas",
      "An ICT risk management framework and policies",
      "Incident classification and reporting procedures",
      "A register of ICT third-party arrangements and contract updates",
    ],
    steps: [
      { title: "Scope", description: "We confirm how DORA reaches you: directly, through a group or through clients." },
      { title: "Assess", description: "Your current position mapped against the five areas." },
      { title: "Remediate", description: "Policies, procedures, contracts and the register put in place." },
      { title: "Test and maintain", description: "Resilience testing and a yearly review." },
    ],
    faqs: [
      { q: "Does DORA apply to UK firms?", a: "Not directly as UK law. It applies to EU financial entities, and through them to their ICT providers by contract, so UK firms with EU group companies or EU financial clients are often affected." },
      { q: "Is DORA the same as UK operational resilience?", a: "They overlap but are different regimes. UK firms regulated by the FCA or PRA follow the UK operational resilience rules; DORA adds its own requirements for EU entities and their suppliers." },
    ],
  },
  'operational-resilience-uk': {
    intro: [
      "UK operational resilience rules (FCA SYSC 15A and PRA SS1/21) ask firms in scope to identify their important business services, set impact tolerances for how much disruption is acceptable, and show they can stay within them in severe but plausible scenarios. The transition period ended on 31 March 2025.",
      "We help you map the people, processes, technology, data and suppliers behind each important business service, test scenarios, fix vulnerabilities and keep the yearly self-assessment the regulator expects.",
    ],
    deliverables: [
      "Important business services and impact tolerances",
      "Service mapping across people, processes, technology and suppliers",
      "Scenario tests and a remediation plan",
      "The yearly self-assessment document",
    ],
    steps: [
      { title: "Identify", description: "Important business services agreed with leadership." },
      { title: "Map", description: "The resources each service depends on, including suppliers." },
      { title: "Test", description: "Severe but plausible scenarios against your impact tolerances." },
      { title: "Self-assess", description: "Findings, remediation and the yearly self-assessment." },
    ],
    faqs: [
      { q: "Which firms are in scope?", a: "Banks, building societies, PRA-designated investment firms, insurers, recognised investment exchanges and enhanced scope SM&CR firms, among others. The FCA publishes the full scope." },
      { q: "Is this the same as business continuity?", a: "Business continuity is part of it, but operational resilience starts from the service your customers rely on and the harm disruption causes them, not only from your internal systems." },
    ],
  },
  'iso-22301-bcm': {
    intro: [
      "ISO 22301 is the international standard for business continuity management: how you keep critical activities running during a disruption, and recover them within agreed times afterwards. It helps with cyber incidents, supplier failures and loss of a site alike.",
      "We run the business impact analysis, write plans people can actually use, and exercise them, so continuity is a habit rather than a document on a shelf.",
    ],
    deliverables: [
      "A business impact analysis with recovery time objectives",
      "Business continuity and IT disaster recovery plans",
      "Exercises and a lessons-learned report",
      "Preparation for ISO 22301 certification, if you want it",
    ],
    steps: [
      { title: "Analyse", description: "Business impact analysis and risk assessment." },
      { title: "Plan", description: "Continuity strategies and plans for each critical activity." },
      { title: "Exercise", description: "Walk-throughs and simulations to test the plans." },
      { title: "Improve", description: "Lessons learned and a yearly review." },
    ],
    faqs: [
      { q: "Do we need certification?", a: "Not necessarily. Many organisations follow ISO 22301 without certifying. Certification helps when clients or tenders ask for evidence." },
      { q: "How is this different from incident response?", a: "Incident response deals with the attack or incident itself. Business continuity keeps the business running while that happens, and recovers it afterwards." },
    ],
  },
  'tlpt-testing': {
    intro: [
      "Under DORA, financial entities identified by their authority must carry out threat-led penetration testing (TLPT) at least every three years: a test of live production systems that imitates real attackers, run by qualified external testers under the authority's oversight.",
      "We do not run the test itself. We prepare you for it: scoping the critical functions, setting up the control team, handling governance and supplier involvement, and planning remediation, in line with the TIBER-EU framework.",
    ],
    deliverables: [
      "A TLPT readiness assessment",
      "Scope of critical or important functions",
      "Control team set-up and governance",
      "A remediation plan after the test",
    ],
    steps: [
      { title: "Assess", description: "We check your readiness against DORA and TIBER-EU expectations." },
      { title: "Scope", description: "Critical or important functions and systems agreed." },
      { title: "Prepare", description: "Control team, confidentiality and supplier arrangements." },
      { title: "Remediate", description: "Findings turned into a tracked plan after the test." },
    ],
    faqs: [
      { q: "Who runs the test?", a: "Qualified external testers, with threat intelligence from a separate provider, under the oversight of the competent authority. We help you prepare and follow up." },
      { q: "Does TLPT apply to UK firms?", a: "DORA TLPT applies to EU financial entities identified by their authority. UK firms may meet similar expectations through CBEST or STAR-FS, or through EU group companies." },
    ],
  },
  'iso-27701-privacy': {
    intro: [
      "ISO/IEC 27701 adds privacy to information security management: the controls and records that show you handle personal data properly, mapped to UK GDPR and EU GDPR. It suits organisations that already have, or plan, ISO/IEC 27001 and want to show privacy maturity to clients.",
      "We extend your existing management system rather than building a second one, so security and privacy share the same risk assessments, audits and reviews.",
    ],
    deliverables: [
      "A gap analysis against ISO/IEC 27701",
      "Privacy controls and records mapped to UK GDPR and EU GDPR",
      "Roles for controller and processor activities",
      "Support through certification, if you want it",
    ],
    steps: [
      { title: "Assess", description: "Your current privacy practice compared with the standard." },
      { title: "Extend", description: "Privacy controls added to your management system." },
      { title: "Evidence", description: "Records, DPIAs and procedures put in place." },
      { title: "Audit", description: "Internal audit and certification support." },
    ],
    faqs: [
      { q: "Does ISO 27701 make us GDPR compliant?", a: "It gives a structured way to manage and evidence privacy, mapped to GDPR, but no certificate guarantees compliance. It does make your compliance much easier to show." },
      { q: "Do we need ISO 27001 first?", a: "ISO/IEC 27701 builds on information security management, so it is usually implemented together with, or after, ISO/IEC 27001." },
    ],
  },
  'soc-2': {
    intro: [
      "SOC 2 is the US attestation report many American customers ask software and service providers for. It reports on controls against the AICPA Trust Services Criteria (security, and optionally availability, processing integrity, confidentiality and privacy). The report is issued by a licensed CPA firm.",
      "We get you audit-ready: we define the scope, close control gaps, set up the evidence you will need and coordinate with the CPA firm. A Type I report covers controls at a point in time; a Type II report covers how they operated over a period, often six to twelve months.",
    ],
    deliverables: [
      "A readiness assessment against the Trust Services Criteria",
      "Control and policy gaps closed",
      "An evidence plan for the observation period",
      "Coordination with the CPA firm",
    ],
    steps: [
      { title: "Scope", description: "Systems, criteria and report type agreed." },
      { title: "Ready", description: "Gaps closed and evidence collection set up." },
      { title: "Type I", description: "Point-in-time report, if you need one first." },
      { title: "Type II", description: "Support through the observation period and the audit." },
    ],
    faqs: [
      { q: "Should a UK company get SOC 2 or ISO 27001?", a: "It depends on your customers. US customers often ask for SOC 2; UK and European customers usually recognise ISO/IEC 27001. Many controls overlap, so one helps with the other." },
      { q: "Who issues the SOC 2 report?", a: "A licensed CPA firm. We prepare you and coordinate the audit, but we do not issue the report." },
    ],
  },
  'nis2-readiness': {
    intro: [
      "NIS2 is the EU cyber security directive for essential and important entities in sectors such as energy, transport, health, digital infrastructure, ICT services, manufacturing and more. It makes management accountable and sets duties for risk management, incident reporting and supply chain security.",
      "It applies to organisations that provide services in the EU, so it reaches UK firms with EU operations, and many others through EU clients' supply chain requirements. We assess where you stand against the NIS2 measures and implement what is missing.",
    ],
    deliverables: [
      "A scope check: whether and how NIS2 reaches you",
      "A gap assessment against the NIS2 risk management measures",
      "Governance, incident reporting and supply chain procedures",
      "Board training on management accountability",
    ],
    steps: [
      { title: "Scope", description: "Sector, size and EU presence checked against the directive." },
      { title: "Assess", description: "Your controls mapped to the NIS2 measures." },
      { title: "Implement", description: "Governance, controls, incident handling and supplier security." },
      { title: "Maintain", description: "Yearly review and board briefing." },
    ],
    faqs: [
      { q: "Does NIS2 apply to UK companies?", a: "It applies to entities providing services in the EU. A UK company with EU operations may be in scope directly, and suppliers to EU entities often have to meet NIS2-style requirements by contract." },
      { q: "Is there a UK equivalent?", a: "The UK has its own NIS Regulations, which the Cyber Security and Resilience Bill updates. The two regimes overlap but are separate." },
    ],
  },
  'hr-advisory': {
    intro: [
      "Small and growing teams need the basics right: contracts, policies and a handbook that match UK employment law, and someone to ask when a tricky situation comes up. Employment law keeps changing, with the Employment Rights Act 2025 bringing changes in stages through 2026 and 2027.",
      "We write and update your documents, and act as a sounding board for everyday HR questions. For legal disputes and tribunal matters we work alongside an employment solicitor.",
    ],
    deliverables: [
      "Employment contracts and written statements",
      "A staff handbook and core policies",
      "Updates when employment law changes",
      "Day-to-day HR advice by email or call",
    ],
    steps: [
      { title: "Review", description: "We check your current contracts, policies and practices." },
      { title: "Update", description: "Documents rewritten to current law and your way of working." },
      { title: "Advise", description: "Help with the questions that come up as you grow." },
      { title: "Keep current", description: "Updates when the law changes." },
    ],
    faqs: [
      { q: "What must an employee receive on day one?", a: "Employees and workers must receive a written statement of the main terms of employment on or before their first day." },
      { q: "Do you give legal advice?", a: "We give practical HR advice and documents. For disputes, tribunal claims or complex legal questions, we bring in or work alongside an employment solicitor." },
    ],
  },
  'hr-onboarding': {
    intro: [
      "Joining and leaving are the moments when mistakes cost most: a missed right-to-work check, a new starter without the access they need, or a leaver who still has access weeks later. A consistent process fixes all three.",
      "We set up joiner and leaver checklists that cover HR, payroll, IT and security together, so access is granted on day one and removed on the last day.",
    ],
    deliverables: [
      "Joiner and leaver checklists",
      "Right-to-work check procedure and records",
      "Access provisioning and removal coordinated with IT",
      "A welcome pack and first-week plan",
    ],
    steps: [
      { title: "Map", description: "We map who does what when someone joins or leaves today." },
      { title: "Design", description: "One checklist across HR, payroll, IT and security." },
      { title: "Run", description: "Support for each joiner and leaver, if you want it." },
      { title: "Check", description: "Periodic checks that leavers no longer have access." },
    ],
    faqs: [
      { q: "Do we have to check right to work for every employee?", a: "Yes. UK employers must check every employee's right to work before employment starts, and keep a record of the check. Failing to do so can lead to a civil penalty." },
      { q: "Why involve security in onboarding?", a: "Because access is where onboarding and security meet: new starters should get only the access they need, and leavers should lose it on their last day." },
    ],
  },
  'hr-payroll-benefits': {
    intro: [
      "Payroll, pensions and benefits involve several providers and strict deadlines: payroll reported to HMRC in real time, workplace pension auto-enrolment, and changes such as National Living Wage increases each April. We coordinate them so people are paid correctly and on time.",
      "We work with your payroll provider, pension scheme and benefits suppliers. The employer duties, such as auto-enrolment, stay with you; we make sure nothing falls between the gaps.",
    ],
    deliverables: [
      "A monthly payroll calendar and checklist",
      "Changes for joiners, leavers and pay rises passed to your provider correctly",
      "Auto-enrolment and pension tasks tracked",
      "Reminders for statutory changes such as wage rate increases",
    ],
    steps: [
      { title: "Review", description: "We check your providers, calendar and current process." },
      { title: "Organise", description: "A single checklist and deadlines everyone can see." },
      { title: "Coordinate", description: "Monthly changes passed to payroll and pensions." },
      { title: "Check", description: "Statutory changes and year-end tasks planned ahead." },
    ],
    faqs: [
      { q: "Do you run payroll ourselves?", a: "No. We coordinate with your payroll provider so it runs correctly. If you do not have one yet, we can help you choose." },
      { q: "Who is responsible for auto-enrolment?", a: "The employer. The Pensions Regulator sets the duties; we help you keep track of them and work with your pension provider." },
    ],
  },
  'claris-filemaker-erp': {
    intro: [
      "Off-the-shelf ERP often forces your business into someone else's process, with a per-seat bill that grows every year. A bespoke system on Claris FileMaker can model how you actually work (projects, operations, compliance and reporting) in one place that you own.",
      "We design and build it with audit trails, role-based access and integrations with the systems you already use, through FileMaker Server and its Data API. Because security is our specialty, access control and logging are designed in from the start.",
    ],
    deliverables: [
      "Process mapping and a data model",
      "A working system delivered in stages",
      "Integrations with your existing systems",
      "Training, documentation and a handover",
    ],
    steps: [
      { title: "Discover", description: "We map your processes, data and reports." },
      { title: "Design", description: "A data model and screens agreed with the people who will use them." },
      { title: "Build", description: "Delivered in stages, so you use it early." },
      { title: "Support", description: "Training, handover and ongoing improvement." },
    ],
    faqs: [
      { q: "Who owns the system?", a: "You do. The system and its data are yours, documented so another developer could take it over." },
      { q: "Can it connect to our accounting software?", a: "Usually yes, through APIs. We confirm each integration during discovery." },
    ],
  },
  'erp-consulting-migration': {
    intro: [
      "Choosing or changing an ERP is one of the riskiest projects a growing business takes on. We give independent, platform-neutral advice: what you need, which platform fits, and how to move without losing data or disrupting operations.",
      "We assess options including NetSuite and other platforms, plan the migration, cleanse and validate the data, and document the cutover. Where a bespoke, auditable system suits you best, we can build it on Claris FileMaker.",
    ],
    deliverables: [
      "A requirements and platform assessment",
      "A migration plan with a documented cutover",
      "Data cleansing, mapping and validation",
      "Post-migration checks and support",
    ],
    steps: [
      { title: "Assess", description: "Requirements, current systems and options." },
      { title: "Choose", description: "A recommendation with costs, risks and trade-offs." },
      { title: "Migrate", description: "Data cleansed, mapped, tested and moved." },
      { title: "Stabilise", description: "Checks and support after go-live." },
    ],
    faqs: [
      { q: "Are you tied to a vendor?", a: "No. We advise on the platform that fits you and say so when a standard product is the better choice." },
      { q: "How do you avoid data problems?", a: "By cleansing and mapping data early, running test migrations and reconciling results before the final cutover." },
    ],
  },
  'business-systems-support': {
    intro: [
      "Business systems need care after go-live: fixes, small changes, new reports and the occasional new module as the business changes. Support and continuous improvement gives you a practitioner who knows your build.",
      "Response times and what is covered are set out in the retainer, and changes are logged so you always know what was done and why.",
    ],
    deliverables: [
      "A support retainer with defined response times",
      "A named practitioner who knows your system",
      "Enhancements and new modules planned with you",
      "A log of every change",
    ],
    steps: [
      { title: "Onboard", description: "We review your system and its documentation." },
      { title: "Support", description: "Requests handled within the agreed response times." },
      { title: "Improve", description: "A backlog of enhancements, prioritised with you." },
      { title: "Review", description: "Regular reviews of what changed and what is next." },
    ],
    faqs: [
      { q: "Do you support systems you did not build?", a: "Often yes, after a short review of the system and its documentation." },
      { q: "What if something urgent breaks?", a: "Urgent issues follow the response times in your retainer, which we agree with you up front." },
    ],
  },
};

// Every entry must be a real service that the site shows.
const known = new Set(SERVICES_MENU.flatMap((s) => s.subsections.map((sub) => sub.id)));
for (const id of Object.keys(DETAILS)) {
  if (!known.has(id)) throw new Error(`serviceDetails: unknown service "${id}"`);
  if (HIDDEN_SERVICES.has(id) && !PAUSED_SERVICES.has(id)) throw new Error(`serviceDetails: service "${id}" is hidden`);
}

export const detailsFor = (id: string): ServiceDetail | undefined => DETAILS[id];
