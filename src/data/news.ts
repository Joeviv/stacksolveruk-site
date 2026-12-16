// "What's changing for your business" (home page side panel): reference rates and hand-picked news.
// Rules: no party politics, no domestic sport, no religion, no violence or wars. Every item with an official source.
// Guards:
//   - at build time: an item without an https source on an allowed domain, without a date, too long, or touching a banned
//     topic breaks the build;
//   - before publishing (scripts/verify.mjs): rates older than 7 days or news reviewed more than 21 days ago block it.
// Rates live in rates.json, written by scripts/rates.mjs.
import rates from './rates.json';

export interface NewsItem {
  id: string;
  scope: 'uk' | 'world';
  title: string; // max 80 characters
  summary: string;
  date: string; // when it takes effect, or of the decision (YYYY-MM-DD)
  when?: string; // shown instead of the date when the authority gives only a month
  announced?: boolean; // announced but not yet in force or legislated: said so on the site
  source: { text: string; href: string };
}

export interface Rate {
  id: 'gbpusd' | 'eurgbp' | 'btcgbp';
  name: string;
  value: number;
  unit: '$' | '£';
  date: string;
  note: string;
  source: { text: string; href: string };
}

export const RATES = rates as { updated: string; list: Rate[] };

/** When the news was last reviewed (scripts/verify.mjs reads this line). */
export const NEWS_REVIEWED = '2026-12-16';

export const NEWS_DOMAINS = ['gov.uk', 'legislation.gov.uk', 'parliament.uk', 'bankofengland.co.uk', 'ico.org.uk', 'europa.eu', 'ecb.europa.eu', 'coinbase.com'] as const;
const allowed = (href: string) => {
  try {
    const u = new URL(href);
    return u.protocol === 'https:' && !u.username && !u.password && NEWS_DOMAINS.some((d) => u.hostname === d || u.hostname.endsWith(`.${d}`));
  } catch {
    return false;
  }
};

// Checked on 16 December 2026 against the official page and a second route (kept in the working notes).
// Order = order on the page: most important first.
export const NEWS: NewsItem[] = [
  {
    "id": "national-living-wage-april-2027",
    "scope": "uk",
    "title": "National Living Wage rises to £13.21 an hour from 1 April 2027",
    "summary": "The 21+ rate rises 3.9% to £13.21, 18 to 20 to £11.27, and 16 to 17 and apprentices to £8.31. Update payroll, budgets and contracts before April and check salaried staff stay above the minimum.",
    "date": "2027-04-01",
    "announced": true,
    "source": {
      "text": "GOV.UK: LPC recommendations take the National Living Wage to £13.21 (28 October 2026)",
      "href": "https://www.gov.uk/government/news/lpc-recommendations-take-the-national-living-wage-to-1321"
    }
  },
  {
    "id": "unfair-dismissal-six-months-2027",
    "scope": "uk",
    "title": "Unfair dismissal protection after six months' service from 1 January 2027",
    "summary": "For dismissals from 1 January 2027 the qualifying period falls from two years to six months and the cap on compensatory awards is removed. Review probation periods, performance processes and dismissal records now.",
    "date": "2027-01-01",
    "source": {
      "text": "legislation.gov.uk: Employment Rights Act 2025 (Commencement No. 4) Regulations 2026, SI 2026/559, reg. 3",
      "href": "https://www.legislation.gov.uk/uksi/2026/559/contents/made"
    }
  },
  {
    "id": "companies-house-identity-verification",
    "scope": "uk",
    "title": "Companies House ID verification: transition over, enforcement under way",
    "summary": "The 12-month transition for existing directors and PSCs ended in November 2026. Unverified directors may commit an offence and penalties can follow. Verification for people who file is due no earlier than November 2027.",
    "date": "2026-11-18",
    "source": {
      "text": "GOV.UK: Companies House approach to non-compliance with mandatory identity verification (updated 19 November 2026)",
      "href": "https://www.gov.uk/government/publications/companies-house-approach-to-non-compliance-with-mandatory-identity-verification/companies-house-approach-to-non-compliance-with-mandatory-identity-verification"
    }
  },
  {
    "id": "mtd-income-tax-april-2027",
    "scope": "uk",
    "title": "Making Tax Digital for Income Tax reaches incomes over £30,000 in April 2027",
    "summary": "From 6 April 2027 sole traders and landlords with qualifying income over £30,000 in 2025 to 2026 must keep digital records and send quarterly updates. Choose compatible software and sign up. The threshold falls to £20,000 in 2028.",
    "date": "2027-04-06",
    "source": {
      "text": "GOV.UK: Find out if and when you need to use Making Tax Digital for Income Tax",
      "href": "https://www.gov.uk/guidance/check-when-to-sign-up-for-making-tax-digital-for-income-tax"
    }
  },
  {
    "id": "bank-rate-4-percent",
    "scope": "uk",
    "title": "Bank Rate at 4% after November rise; next decision 17 December 2026",
    "summary": "The Bank of England raised Bank Rate from 3.75% to 4% on 5 November 2026, its first rise since 2023. Review variable-rate borrowing and cash flow. Further decisions follow on 17 December and 4 February 2027.",
    "date": "2026-11-05",
    "source": {
      "text": "Bank of England: Monetary Policy Summary, November 2026",
      "href": "https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2026/november-2026"
    }
  },
  {
    "id": "cyber-security-resilience-bill",
    "scope": "uk",
    "title": "Cyber Security and Resilience Bill passes Parliament, awaits Royal Assent",
    "summary": "Both Houses agreed the final text on 14 December 2026. The Bill updates the NIS rules for essential and digital services, including managed service providers. Duties start later by regulations, so map your exposure now.",
    "date": "2026-12-14",
    "announced": true,
    "source": {
      "text": "UK Parliament: Cyber Security and Resilience (Network and Information Systems) Bill, stages",
      "href": "https://bills.parliament.uk/bills/4035/stages"
    }
  },
  {
    "id": "employment-rights-april-2027",
    "scope": "uk",
    "title": "April 2027: bereavement leave and equality action plans planned",
    "summary": "The Government plans day-one bereavement leave, mandatory gender equality and menopause action plans for pay gap reporters, wider blacklisting protection and a new collective redundancy threshold. Dates are subject to Parliament.",
    "date": "2027-04-01",
    "announced": true,
    "when": "April 2027",
    "source": {
      "text": "GOV.UK: Plan to Make Work Pay and Employment Rights Act timeline update (updated 2 December 2026)",
      "href": "https://www.gov.uk/government/publications/implementing-the-plan-to-make-work-pay-and-employment-rights-act/plan-to-make-work-pay-and-employment-rights-act-timeline-update"
    }
  },
  {
    "id": "eu-ai-act-high-risk-2027",
    "scope": "world",
    "title": "EU AI Act: high-risk rules for hiring and credit tools delayed to December 2027",
    "summary": "The AI Omnibus, in force since July 2026, moved Annex III high-risk duties to 2 December 2027 and product-embedded AI to 2 August 2028. Transparency rules already apply. UK firms selling AI into the EU should plan now.",
    "date": "2027-12-02",
    "source": {
      "text": "European Commission: AI Act regulatory framework and timeline",
      "href": "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai"
    }
  },
  {
    "id": "eu-cyber-resilience-act",
    "scope": "world",
    "title": "EU Cyber Resilience Act: full product duties apply from 11 December 2027",
    "summary": "Makers of software and connected products sold in the EU have had to report actively exploited vulnerabilities since 11 September 2026. Security-by-design and conformity duties follow on 11 December 2027.",
    "date": "2027-12-11",
    "source": {
      "text": "European Commission: Cyber Resilience Act",
      "href": "https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act"
    }
  }
];

// ── Build-time validation ────────────────────────────────────────────────────
const BANNED = /\b(election|labour party|conservative|tory|reform uk|lib dem|war|attack|terror|killed|church|mosque|religio|premier league|football club)\b/i;
{
  const ids = new Set<string>();
  for (const n of NEWS) {
    const at = `news: "${n.id}"`;
    if (ids.has(n.id)) throw new Error(`${at} is repeated`);
    ids.add(n.id);
    if (n.title.length > 80) throw new Error(`${at}: title longer than 80 characters`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date)) throw new Error(`${at}: invalid date`);
    if (!allowed(n.source.href)) throw new Error(`${at}: source outside the allowed domains (${n.source.href})`);
    if (BANNED.test(`${n.title} ${n.summary}`)) throw new Error(`${at}: touches a topic the panel leaves out`);
    if (/[—]/.test(n.title + n.summary)) throw new Error(`${at}: uses an em dash`);
  }
  for (const r of RATES.list) if (!allowed(r.source.href)) throw new Error(`rates: "${r.id}" source outside the allowed domains`);
}
