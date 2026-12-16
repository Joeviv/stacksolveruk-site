// "EU AI readiness": the pill at the end of the country row above the calendar. What applies to UK and EU businesses
// that adopt AI, where to start and how we help. Dates checked on 16 December 2026 against the EU AI Act as amended by
// the AI Omnibus (Regulation (EU) 2026/1744, in force 27 July 2026) and the Cyber Resilience Act; see SOURCES.
// Services are checked against the services menu at build time by serviceLinksFor() (hidden services fail the build).
import { serviceLinksFor, type ServiceLink } from './serviceLinks';
import type { Link } from './agenda';

export interface Readiness {
  title: string;
  lead: string;
  applies: { text: string }[];
  start: string[];
  services: ServiceLink[];
  sources: Link[];
}

export const EU_AI: Readiness = {
  title: 'EU AI readiness: adopt AI safely in the UK and the EU',
  lead:
    'The EU AI Act also reaches UK businesses that offer AI systems in the EU or whose AI output is used there. In the UK, AI that uses personal data must meet UK GDPR. Here is what applies and where to start.',
  applies: [
    { text: 'Since 2 February 2025: banned AI practices, and a duty to support AI literacy among staff who use AI (eased by the 2026 AI Omnibus).' },
    { text: 'Since 2 August 2025: rules for providers of general-purpose AI models.' },
    { text: '2 December 2027: high-risk uses such as hiring and credit scoring (moved from August 2026).' },
    { text: '2 August 2028: AI built into regulated products such as machinery and medical devices.' },
    { text: 'Cyber Resilience Act: software and connected products sold in the EU must report exploited vulnerabilities since 11 September 2026; full duties from 11 December 2027.' },
    { text: 'Whenever AI uses personal data, UK GDPR or EU GDPR applies, often with a data protection impact assessment.' },
  ],
  start: [
    'List the AI tools your teams use, including free ones on personal accounts.',
    'Sort each use by risk and name who is accountable for it.',
    'Keep personal and client data out of public AI tools, or use a private set-up.',
    'Give staff short, practical training on safe AI use.',
    "Check each AI supplier's terms: where data is stored, for how long, and whether it trains on your data.",
  ],
  services: serviceLinksFor(['sovereign-ai', 'gap-analysis', 'risk-assessment', 'gdpr-uk-gdpr', 'dpo-as-service', 'security-awareness']),
  sources: [
    { text: 'European Commission: AI Act', href: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai' },
    { text: 'AI Omnibus, Regulation (EU) 2026/1744', href: 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng' },
    { text: 'European Commission: Cyber Resilience Act', href: 'https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act' },
    { text: 'ICO: artificial intelligence and data protection', href: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/artificial-intelligence/' },
  ],
};
