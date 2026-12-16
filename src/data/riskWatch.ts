// "Risk watch by sector": a row of sector pills under the calendar; each opens to risks, prevention and our services.
// Each risk restates a sourced pattern from src/data/industries.json (the page /threats-by-industry/ shows the figures
// and the official source of each one); a risk with its own source carries it here. "Prevent" is our practical advice.
// Services are checked against the services menu at build time by serviceLinksFor().
import industries from './industries.json';
import { serviceLinksFor, type ServiceLink } from './serviceLinks';
import type { Link } from './agenda';
import { matrixFor, type MatrixRow } from './sectorMatrix';

interface Risk {
  text: string;
  source?: Link; // only when the risk is not already one of the sourced patterns on /threats-by-industry/
}
interface Watch {
  id: string; // an industry id in industries.json: the link goes to /threats-by-industry/#<id>
  name: string;
  short: string; // the label on the pill under the calendar
  risks: Risk[];
  prevent: string[];
  services: string[];
}

const WATCH: Watch[] = [
  {
    id: 'retail',
    name: 'Retail and supermarkets',
    short: 'Retail',
    risks: [
      { text: 'Callers posing as staff get the IT help desk to reset passwords and MFA.' },
      { text: 'Ransomware that stops tills, online orders and deliveries for weeks.' },
      {
        text: 'Fridge and plant controllers left on old firmware: critical flaws were found in refrigeration monitoring systems.',
        source: { text: 'CISA advisory ICSA-26-057-10 (Feb 2026)', href: 'https://www.cisa.gov/news-events/ics-advisories/icsa-26-057-10' },
      },
    ],
    prevent: [
      'Cyber Essentials Plus across stores, warehouses and head office.',
      'Keep firmware on fridges, tills and building controllers up to date, and keep them off the office network.',
      'Check who is calling before any password or MFA reset.',
    ],
    services: ['vulnerability-review', 'cyber-essentials-plus', 'security-awareness', 'incident-response'],
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    short: 'Healthcare',
    risks: [
      { text: 'Ransomware that takes clinical and admin systems offline.' },
      { text: 'Patient data stolen, then a ransom demanded not to publish it.' },
      { text: 'Attacks on IT and clinical suppliers that stop care.' },
    ],
    prevent: ['Offline, tested backups and a rehearsed incident plan.', 'MFA on every remote and admin login.', "Check suppliers' security before you sign."],
    services: ['cyber-essentials-plus', 'incident-response', 'gdpr-uk-gdpr', 'sovereign-ai'],
  },
  {
    id: 'professional-services',
    name: 'Law, accounting and consultancy',
    short: 'Professional services',
    risks: [
      { text: 'A doctored email with new bank details during a transaction.' },
      { text: 'Ransomware and extortion where downtime costs billable hours.' },
      { text: 'Weak security at the outsourced IT provider.' },
    ],
    prevent: ['Confirm any change of bank details by phone, on a number you already have.', 'MFA on email and client portals.', 'Cyber Essentials Plus for the firm and its IT provider.'],
    services: ['security-retainer', 'cyber-essentials-plus', 'security-awareness', 'sovereign-ai'],
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    short: 'Manufacturing',
    risks: [
      { text: 'Ransomware that stops production lines.' },
      { text: 'Control systems reachable from the internet, often with default passwords.' },
      { text: 'One weakness in a common OT product reused across many sites.' },
    ],
    prevent: ['Separate factory systems from the office network.', 'Change default passwords and keep controller firmware current.', 'Plan how to keep producing while IT is down.'],
    services: ['vulnerability-review', 'security-architecture', 'iso-22301-bcm', 'incident-response'],
  },
  {
    id: 'education',
    name: 'Schools and universities',
    short: 'Education',
    risks: [{ text: 'Phishing, by far the main threat.' }, { text: 'Emails impersonating the institution or its staff.' }, { text: 'Ransomware hitting colleges and universities.' }],
    prevent: ['Short, regular phishing training for staff.', 'MFA for staff and admin accounts.', 'Offline backups of student and finance records.'],
    services: ['cyber-essentials-plus', 'security-awareness', 'dpo-as-service', 'incident-response'],
  },
  {
    id: 'charities',
    name: 'Charities',
    short: 'Charities',
    risks: [{ text: "Phishing that pretends to be a trustee or the charity's bank." }, { text: 'Fake websites that copy the charity to take donations.' }, { text: 'Ransomware that threatens to sell donor data.' }],
    prevent: ['Cyber Essentials as a solid, affordable baseline.', 'Watch for look-alike websites and protect your email domain.', 'Backups you have tested by restoring them.'],
    services: ['vulnerability-review', 'cyber-essentials-plus', 'security-awareness', 'gap-analysis'],
  },
  {
    id: 'financial-services',
    name: 'Financial services',
    short: 'Financial services',
    risks: [{ text: 'Phishing, smishing and vishing aimed at customers.' }, { text: 'Denial of service attacks on online banking and payments.' }, { text: 'Breaches and ransomware at suppliers.' }],
    prevent: ['Test how you keep important services running in a severe incident.', 'Oversee critical suppliers and their exit plans.', 'Protect online channels against denial of service.'],
    services: ['operational-resilience-uk', 'dora-readiness', 'tprm-programme', 'incident-response'],
  },
];

// Every id must be a real industry on /threats-by-industry/.
const known = new Set(industries.industries.map((i) => i.id));
for (const w of WATCH) if (!known.has(w.id)) throw new Error(`risk watch: unknown industry "${w.id}"`);

export interface RiskWatchItem extends Omit<Watch, 'services'> {
  href: string;
  services: ServiceLink[];
  matrix: MatrixRow[];
}
export const RISK_WATCH: RiskWatchItem[] = WATCH.map((w) => ({
  ...w,
  href: `/threats-by-industry/#${w.id}`,
  services: serviceLinksFor(w.services),
  matrix: matrixFor(w.id),
}));
