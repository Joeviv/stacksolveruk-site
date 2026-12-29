// File: src/data/guide.ts
// The prevention guide (/guides/protect-your-business/) and the short version on the home page.
// Rules: British English, plain, no statistics we cannot source, no fear. We PREPARE organisations for
// Cyber Essentials; the certificate is issued by an IASME-licensed Certification Body, never by us.
// The National Cyber Action Plan box states what the plan says. It must never suggest that the plan, the
// Government or the NCSC endorses, approves or works with us: the plan endorses no firm.

import { PAUSED_SERVICES } from './paused';

export const GUIDE = {
  path: '/guides/protect-your-business/',
  title: 'Protect Your Business from Cyber Attacks | StackSolver UK',
  description:
    'A practical cyber security checklist for UK businesses and boards: what to do first, free government help and what the National Cyber Action Plan asks.',
  h1: 'How to protect your business from cyber attacks',
  published: '2026-12-29',
  modified: '2026-12-29', // plan facts checked against GOV.UK on this day
  modifiedText: '29 December 2026',
  intro: [
    'This guide is for owners, directors and managers of small and medium-sized UK organisations, and for the boards they report to. It sets out the practical steps that stop the most common attacks: phishing, stolen passwords, unpatched software and fraud by impersonation. Few of them need a large budget. Most need a decision, an owner and a date.',
    'Why now: the UK Government has published a National Cyber Action Plan that asks every organisation to manage cyber risk as seriously as financial risk, and parts of it will become requirements for public sector suppliers and for larger organisations. The steps below are a sensible place to start, whatever your size.',
  ],
};

export const NCAP = {
  heading: "We support the UK Government's National Cyber Action Plan",
  url: 'https://www.gov.uk/government/publications/national-cyber-action-plan',
  source: 'National Cyber Action Plan (CP 1733), Cabinet Office, 9 December 2026',
  text: [
    'The National Cyber Action Plan was published by the Cabinet Office on 9 December 2026 (CP 1733). It is built on three pillars: confront threats, strengthen resilience and secure growth, with more than 40 commitments running to 2028.',
    'It asks every organisation to treat cyber risk with the same rigour as financial or operational risk, to secure its supply chain, to report incidents and to test its recovery plans. Public sector suppliers will need Cyber Essentials or equivalent controls, and ransomware reporting is planned to become mandatory for medium and large organisations.',
  ],
  action: 'We help organisations act on what the plan asks of them.',
  disclaimer: 'StackSolver UK is an independent consultancy. The plan does not endorse any firm, including us.',
};

export type ChecklistGroup = { id: string; title: string; items: string[] };

export const CHECKLIST: ChecklistGroup[] = [
  {
    id: 'systems',
    title: 'Systems and devices',
    items: [
      'Run only software and operating systems that still receive security updates.',
      'Turn on automatic updates, and apply critical and high-risk patches within 14 days.',
      'Change default settings and passwords on every new device and service before you use it.',
      'Remove software, apps and accounts you no longer use.',
      'Keep malware protection switched on and up to date on every computer.',
      'Encrypt laptops and phones, so a lost device does not become a data breach.',
    ],
  },
  {
    id: 'networks',
    title: 'Networks',
    items: [
      'Keep a firewall between your network and the internet, and change the router and firewall admin password from the default.',
      'Require multi-factor authentication (MFA) for remote access and VPN.',
      'Put guests and personal devices on a separate Wi-Fi network.',
      'Separate critical systems, such as payments or production, from the rest of the network.',
      'Close ports and services you do not use, and check again after every change.',
    ],
  },
  {
    id: 'access',
    title: 'Accounts and access',
    items: [
      'Turn on MFA everywhere you can, starting with email and administrator accounts.',
      'Give administrators a separate account for admin work, and use it for nothing else.',
      'Give each person only the access their role needs, and review it regularly.',
      'Use a password manager, with a long, unique password for every service.',
      "Remove access on someone's last day, not weeks later.",
    ],
  },
  {
    id: 'data',
    title: 'Data and backups',
    items: [
      'Know where your important data lives: in which systems, cloud services and suppliers.',
      'Follow the 3-2-1 rule: three copies, on two types of storage, with one copy offline or immutable.',
      'Test a restore regularly. A backup you have never restored is a hope, not a plan.',
      'Encrypt sensitive data, both stored and in transit.',
      'Keep only the personal data you need, as UK GDPR requires.',
    ],
  },
  {
    id: 'people',
    title: 'People',
    items: [
      'Run short, regular awareness sessions on phishing and social engineering, rather than one long annual course.',
      'Make it easy and blame-free to report a suspicious email or a mistake. Early reports limit the damage.',
      'Confirm any request to make a payment or change bank details by phone, on a number you already hold.',
    ],
  },
  {
    id: 'suppliers',
    title: 'Suppliers',
    items: [
      'List the suppliers that can reach your data or your systems.',
      'Ask them for Cyber Essentials or equivalent controls, and check again when contracts renew.',
      'Put incident notification terms in your contracts: how quickly they tell you, and what they share.',
    ],
  },
  {
    id: 'incident',
    title: 'Be ready for an incident',
    items: [
      'Write a short incident response plan: who decides, who to call and what to switch off.',
      'Rehearse recovery, including a restore from backup, before you need it.',
      'Keep offline copies of the plan and of key contacts, in case email and files are unavailable.',
      'Review your cyber insurance: what it covers, and what it expects of you.',
      'Report fraud and cyber crime to Report Fraud, and sign up to the NCSC Early Warning service.',
    ],
  },
  {
    id: 'leadership',
    title: 'Leadership',
    items: [
      'Make the board own cyber risk, in the same way it owns financial risk.',
      'Ask for short, regular reporting on the main risks and on progress against them.',
      'Give security a budget and a named owner.',
      PAUSED_SERVICES.has('cyber-essentials-plus')
        ? 'Use Cyber Essentials as a baseline. The certificate is issued by an IASME-licensed Certification Body.'
        : 'Use Cyber Essentials as a baseline. We prepare organisations for the assessment; the certificate is issued by an IASME-licensed Certification Body.',
    ],
  },
];

// Free government help. Only these links. Check each one still resolves (HTTP 200) before every publish.
export const FREE_HELP = [
  { name: 'NCSC Early Warning', url: 'https://www.ncsc.gov.uk/section/active-cyber-defence/early-warning', text: 'A free NCSC service that alerts you to possible attacks on, or compromises of, your network.' },
  { name: 'Cyber Essentials (NCSC)', url: 'https://www.ncsc.gov.uk/cyberessentials/overview', text: 'What the scheme covers, the five controls and how the assessment works.' },
  { name: 'Cyber Action Toolkit (NCSC)', url: 'https://cybertoolkit.service.ncsc.gov.uk/', text: 'Free, step-by-step guidance from the NCSC for small organisations.' },
  { name: 'Report Fraud', url: 'https://www.reportfraud.police.uk/', text: 'Where to report fraud and cyber crime.' },
  { name: 'Cyber Resilience Pledge (GOV.UK)', url: 'https://www.gov.uk/government/publications/cyber-resilience-pledge', text: 'The Government publication on the Cyber Resilience Pledge for organisations and their leaders.' },
];

export const GUIDE_CTA = {
  heading: 'Want a second pair of eyes?',
  text: 'Book a free, short call. Tell us where you are, and we will tell you what to do first. We reply within two working days.',
  areas: ['cyber', 'governance', 'risk', 'compliance'],
};

// The short version for the home page: the first things to do, in order.
export const TOP_ACTIONS = [
  { title: 'Turn on MFA', text: 'Start with email and administrator accounts.' },
  { title: 'Patch quickly', text: 'Critical and high-risk updates within 14 days.' },
  { title: 'Back up, then test', text: 'Keep one copy offline or immutable, and practise a restore.' },
  { title: 'Verify payments', text: 'Confirm any change of bank details by phone, on a number you already hold.' },
  { title: 'Close old access', text: "Remove accounts on someone's last day." },
  { title: 'Plan for the bad day', text: 'Write down who decides and who to call in an incident.' },
];
