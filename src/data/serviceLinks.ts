// "How we can help": links from calendar dates, news items and cyber figures to the services that answer them.
// Rules by id; every service id is checked against the services menu at build time (a hidden or unknown id fails).
import { SERVICES_MENU } from './menuData';
import { HIDDEN_SERVICES, servicePath } from './serviceGuide';
import { notPaused } from './paused';
import type { CalendarEvent } from './agenda';

const TITLES = new Map(SERVICES_MENU.flatMap((s) => s.subsections.map((sub) => [sub.id, sub.title] as const)));
export interface ServiceLink {
  id: string;
  title: string;
  href: string;
}
/** Links for a list of services, leaving out the paused ones. */
const links = (ids: string[]) => notPaused(ids).map(link);
const link = (id: string): ServiceLink => {
  const title = TITLES.get(id);
  if (!title) throw new Error(`serviceLinks: unknown service "${id}"`);
  if (HIDDEN_SERVICES.has(id)) throw new Error(`serviceLinks: service "${id}" is hidden on the site`);
  return { id, title, href: servicePath(id) };
};

// First matching rule wins. Conferences, festivals and most yearly dates get no link: they are dates, not problems.
const EVENT_RULES: [RegExp, string[]][] = [
  [/^ico-/, ['gdpr-uk-gdpr', 'dpo-as-service']],
  [/cyber-essentials/, ['cyber-essentials-plus']],
  [/^patch-tuesday-|^oracle-cpu-|^cisco-|^ncsc-.*-patch-|end-of-support/, ['cyber-essentials-plus', 'penetration-testing']],
  [/tls-certificate/, ['security-architecture']],
  [/world-backup-day/, ['iso-22301-bcm', 'incident-response']],
  [/data-protection-day/, ['gdpr-uk-gdpr', 'security-awareness']],
  [/safer-internet-day|awareness-month/, ['security-awareness']],
  [/^black-friday-|^cyber-monday-/, ['security-awareness']],
  [/ncsc-annual-review/, ['vciso-retainer', 'incident-response']],
  [/eu-cra-/, ['gap-analysis', 'risk-assessment']],
  [/nlw-nmw|mandatory-payrolling|employer-nics|p60|p11d|class-1a/, ['hr-payroll-benefits']],
];
export function servicesForEvent(e: CalendarEvent): ServiceLink[] {
  const rule = EVENT_RULES.find(([re]) => re.test(e.id));
  return rule ? links(rule[1]) : [];
}

const NEWS: Record<string, string[]> = {
  'national-living-wage-april-2027': ['hr-payroll-benefits'],
  'unfair-dismissal-six-months-2027': ['hr-advisory'],
  'employment-rights-april-2027': ['hr-advisory'],
  'cyber-security-resilience-bill': ['nis2-readiness', 'tprm-programme'],
  'eu-ai-act-high-risk-2027': ['gap-analysis'],
  'eu-cyber-resilience-act': ['gap-analysis', 'risk-assessment'],
};
export const servicesForNews = (id: string) => links(NEWS[id] ?? []);

const STATS: Record<string, string[]> = {
  'cve-ytd': ['penetration-testing'],
  'kev-ytd': ['cyber-essentials-plus', 'vulnerability-review'],
  'uk-breaches': ['cyber-essentials-plus', 'security-awareness'],
  'ncsc-significant': ['incident-response'],
};
export const servicesForStat = (id: string) => links(STATS[id] ?? []);
export const serviceLinksFor = (ids: string[]) => links(ids);

// Check every rule at build time, so a renamed or hidden service breaks the build instead of a link.
for (const ids of [...EVENT_RULES.map(([, v]) => v), ...Object.values(NEWS), ...Object.values(STATS)]) links(ids);
