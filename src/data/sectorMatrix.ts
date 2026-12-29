// "Compliance and opportunity map" under each sector in the risk watch: the rules and standards buyers in that sector
// face, what each asks in plain words, the services that answer it and the business opportunity.
// Each rule restates the regulation lines on /threats-by-industry/ (src/data/industries.json) or a scheme already cited
// on the site; sources are the same official pages. Checked 16 December 2026.
// Services are checked against the services menu at build time by serviceLinksFor() (hidden services fail the build).
import { serviceLinksFor, type ServiceLink } from './serviceLinks';
import type { Link } from './agenda';

interface Row {
  rule: string;
  source?: Link; // a standard with no single official page (e.g. ISO 22301) has none
  asks: string;
  services: string[];
  opportunity: string;
}
export interface MatrixRow extends Omit<Row, 'services'> {
  services: ServiceLink[];
}

const CE: Link = { text: 'NCSC: Cyber Essentials', href: 'https://www.ncsc.gov.uk/cyberessentials/overview' };
const PECR: Link = { text: 'ICO: guide to PECR', href: 'https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/' };
const UKGDPR: Link = { text: 'ICO: UK GDPR guidance', href: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/' };
const DFE: Link = {
  text: 'DfE: cyber security standards for schools and colleges',
  href: 'https://www.gov.uk/guidance/meeting-digital-and-technology-standards-in-schools-and-colleges/cyber-security-standards-for-schools-and-colleges',
};

const MATRIX: Record<string, Row[]> = {
  retail: [
    { rule: 'PCI DSS', source: { text: 'PCI Security Standards Council', href: 'https://www.pcisecuritystandards.org/' }, asks: 'Protect card data and pass the yearly check your bank asks for: a self-assessment or an audit.', services: ['gap-analysis', 'penetration-testing'], opportunity: 'Keep card payments and bank terms in good standing.' },
    { rule: 'UK GDPR and PECR', source: PECR, asks: 'Lawful handling of customer data, and consent rules for marketing emails and texts.', services: ['gdpr-uk-gdpr', 'dpo-as-service'], opportunity: 'Marketing lists you can use with confidence.' },
    { rule: 'Cyber Essentials', source: CE, asks: 'Five basic controls checked by an IASME-licensed body; Plus adds a technical audit.', services: ['cyber-essentials-plus', 'gap-analysis'], opportunity: 'Qualify for supply contracts and public tenders that require it.' },
  ],
  healthcare: [
    { rule: 'NHS Data Security and Protection Toolkit', source: { text: 'NHS DSPT', href: 'https://www.dsptoolkit.nhs.uk/' }, asks: 'A yearly self-assessment if you have access to NHS patient data or systems, aligned to the NCSC Cyber Assessment Framework.', services: ['gap-analysis', 'risk-assessment'], opportunity: 'Keep access to NHS contracts and data.' },
    { rule: 'UK GDPR: health data', source: { text: 'ICO: personal data breaches', href: 'https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/' }, asks: 'Extra care for special category data, and notifiable breaches reported to the ICO within 72 hours.', services: ['gdpr-uk-gdpr', 'dpo-as-service', 'incident-response'], opportunity: 'Patients and partners trust how you handle records.' },
    { rule: 'Cyber Essentials Plus', source: CE, asks: 'An independent technical check of basic controls, which many healthcare buyers ask for.', services: ['cyber-essentials-plus', 'gap-analysis'], opportunity: 'Stand out in NHS and care-sector procurement.' },
  ],
  'professional-services': [
    { rule: 'SRA rules for law firms', source: { text: 'SRA: information and cyber security', href: 'https://www.sra.org.uk/risk/outlook/priority-risks/information-cyber-security/' }, asks: 'Protect client money and information, and report serious cyber incidents.', services: ['security-awareness', 'incident-response'], opportunity: 'Answer client and insurer security questionnaires with evidence.' },
    { rule: 'Cyber Essentials', source: CE, asks: 'Basic controls checked independently, often asked for by clients and in public tenders.', services: ['cyber-essentials-plus', 'gap-analysis'], opportunity: 'Meet the bar set in tenders and panel reviews.' },
    { rule: 'UK GDPR', source: UKGDPR, asks: 'Lawful, secure handling of client and staff personal data.', services: ['gdpr-uk-gdpr', 'iso-27001'], opportunity: 'Clear answers when a client asks how you handle their data.' },
  ],
  manufacturing: [
    { rule: 'PSTI product security rules', source: { text: 'GOV.UK: consumer connectable product security', href: 'https://www.gov.uk/guidance/regulations-consumer-connectable-product-security' }, asks: 'Connected consumer products: no universal default passwords, a way to report vulnerabilities and a stated support period.', services: ['security-architecture', 'gap-analysis'], opportunity: 'Keep connected products on UK shelves.' },
    { rule: 'EU Cyber Resilience Act', source: { text: 'European Commission: Cyber Resilience Act', href: 'https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act' }, asks: 'Products with digital elements sold in the EU: report exploited vulnerabilities since 11 September 2026; full duties from 11 December 2027.', services: ['gap-analysis', 'risk-assessment'], opportunity: 'Keep selling into the EU.' },
    { rule: 'Def Stan 05-138', source: { text: 'GOV.UK: Def Stan 05-138', href: 'https://www.gov.uk/government/publications/cyber-security-for-defence-suppliers-def-stan-05-138' }, asks: 'Cyber controls for Ministry of Defence suppliers, set by the risk level of each contract.', services: ['cyber-essentials-plus', 'security-architecture'], opportunity: 'Qualify for defence supply chains.' },
    { rule: 'ISO 22301 business continuity', asks: 'A tested plan to keep producing when IT or plant systems are down.', services: ['iso-22301-bcm', 'incident-response'], opportunity: 'Shorter stoppages and customers who trust your delivery dates.' },
  ],
  education: [
    { rule: 'DfE cyber security standards', source: DFE, asks: 'Baseline standards for schools and colleges; Cyber Essentials is required for colleges under their funding agreement.', services: ['cyber-essentials-plus', 'gap-analysis'], opportunity: 'Show governors and trustees where you stand.' },
    { rule: 'RPA cyber cover', source: DFE, asks: 'A cyber response plan is a condition of the DfE risk protection arrangement.', services: ['incident-response', 'security-awareness'], opportunity: 'Keep your RPA cyber cover valid.' },
    { rule: 'UK GDPR', source: UKGDPR, asks: 'Schools that are public authorities must appoint a data protection officer.', services: ['dpo-as-service', 'gdpr-uk-gdpr'], opportunity: 'One accountable expert for data protection.' },
  ],
  charities: [
    { rule: 'Charity Commission serious incidents', source: { text: 'GOV.UK: report a serious incident in your charity', href: 'https://www.gov.uk/guidance/how-to-report-a-serious-incident-in-your-charity' }, asks: 'Trustees stay responsible for cyber risk and may need to report a serious incident, such as a data breach.', services: ['incident-response', 'gap-analysis'], opportunity: 'Report on time and keep trustees and funders informed.' },
    { rule: 'UK GDPR and PECR', source: PECR, asks: 'Lawful use of donor data, and consent rules for fundraising emails and texts.', services: ['gdpr-uk-gdpr', 'dpo-as-service'], opportunity: 'Donor lists you can use with confidence.' },
    { rule: 'Cyber Essentials', source: CE, asks: 'An affordable baseline of five controls, checked independently.', services: ['cyber-essentials-plus', 'security-awareness'], opportunity: 'Show funders and commissioners a recognised baseline.' },
  ],
  'financial-services': [
    { rule: 'FCA operational resilience (SYSC 15A)', source: { text: 'FCA: operational resilience', href: 'https://www.fca.org.uk/firms/operational-resilience' }, asks: 'Stay within impact tolerances for important business services, since 31 March 2025.', services: ['operational-resilience-uk', 'incident-response'], opportunity: 'Show the regulator and your board that you can stay within tolerance.' },
    { rule: 'FCA PS26/2 incident and third-party reporting', source: { text: 'FCA: PS26/2', href: 'https://www.fca.org.uk/publications/policy-statements/ps26-2-operational-incident-third-party-reporting' }, asks: 'New operational incident and material third-party reporting rules from 18 March 2027.', services: ['tprm-programme', 'incident-response'], opportunity: 'Be ready before the reporting rules start.' },
    { rule: 'DORA', source: { text: 'ESMA: DORA', href: 'https://www.esma.europa.eu/digital-operational-resilience-act-dora' }, asks: 'Applies to EU financial entities since 17 January 2025, and through contracts to UK firms that supply them with ICT services.', services: ['dora-readiness', 'tprm-programme'], opportunity: 'Keep serving EU clients.' },
  ],
};

/** The map for a sector; every sector in the risk watch must have one. */
export const matrixFor = (id: string): MatrixRow[] => {
  const rows = MATRIX[id];
  if (!rows) throw new Error(`sector matrix: no rows for "${id}"`);
  return rows.map((r) => ({ ...r, services: serviceLinksFor(r.services) }));
};
