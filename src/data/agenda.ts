// Calendar: dates that matter to a business in the United Kingdom, by city and category.
// Scope (Dec 2026): cyber security, regulation and compliance dates only. No sport, festivals, product launches or weather.
// Rule: every event carries its official source and the date it was checked. A wrong date makes the company look bad.
// Guards:
//   - at build time: an event without a source, without a check date, with an unknown city or category, or with a link
//     outside SOURCE_DOMAINS breaks the build;
//   - before publishing (scripts/verify.mjs): an event in the next 60 days checked more than 45 days ago, or an
//     expected date less than 15 days away, blocks publication.
// Where the events come from:
//   - agenda/curated.json: checked by hand against the official page and a second, independent source
//     (the second sources are kept in the working notes, not on the site);
//   - agenda/bank-holidays.json: written by scripts/agenda-build.mjs from GOV.UK's bank-holidays.json (OGL v3.0);
//   - Microsoft's monthly security updates: computed here (second Tuesday of each month, Microsoft's published rule).
// Monthly upkeep: re-check the next two months against their sources and update `verified`.
import curated from './agenda/curated.json';
import bankHolidays from './agenda/bank-holidays.json';

export type Day = string; // YYYY-MM-DD

/** Where an event applies. Cities are the filter; the other values are scopes every matching city also sees. */
export const PLACES = {
  uk: 'Across the UK',
  'england-wales': 'England and Wales',
  england: 'England',
  wales: 'Wales',
  scotland: 'Scotland',
  ni: 'Northern Ireland',
  world: 'Worldwide',
  london: 'London',
  manchester: 'Manchester',
  birmingham: 'Birmingham',
  edinburgh: 'Edinburgh',
  glasgow: 'Glasgow',
  leeds: 'Leeds',
  bristol: 'Bristol',
  cardiff: 'Cardiff',
  belfast: 'Belfast',
} as const;
export type Place = keyof typeof PLACES;

export const CITIES = ['london', 'manchester', 'birmingham', 'edinburgh', 'glasgow', 'leeds', 'bristol', 'cardiff', 'belfast'] as const;
export type City = (typeof CITIES)[number];
const NATION: Record<City, 'england' | 'wales' | 'scotland' | 'ni'> = {
  london: 'england',
  manchester: 'england',
  birmingham: 'england',
  leeds: 'england',
  bristol: 'england',
  cardiff: 'wales',
  edinburgh: 'scotland',
  glasgow: 'scotland',
  belfast: 'ni',
};

/** The city filter: all, one city, UK-wide only, or worldwide only. */
export type CityFilter = 'all' | City | 'uk-wide' | 'worldwide';
export const CITY_FILTERS: { id: CityFilter; label: string }[] = [
  { id: 'all', label: 'All cities' },
  ...CITIES.map((c) => ({ id: c, label: PLACES[c] })),
  { id: 'uk-wide', label: 'Across the UK' },
  { id: 'worldwide', label: 'Worldwide' },
];

export const CATEGORIES = {
  cyber: {
    name: 'Cybersecurity',
    description: 'Monthly security updates worth applying, and the main cyber security dates and conferences.',
  },
  finance: {
    name: 'Regulation & compliance',
    description: 'New rules and statutory deadlines: UK and EU regulation, HMRC and Companies House filing dates, payroll and employment law.',
  },
} as const;
export type Category = keyof typeof CATEGORIES;

/** Round Apple-style icons (see src/components/calendar/Icon.astro). */
export type IconName = 'calendar' | 'shield' | 'document' | 'fair' | 'all';
export const CATEGORY_ICON: Record<Category, IconName> = {
  finance: 'document',
  cyber: 'shield',
};

/**
 * confirmed: the authority or organiser has published the date and we checked it on their page.
 * expected: not official yet; worked out from a firm rule (given in `basis`) and labelled as such on the site.
 */
export type Status = 'confirmed' | 'expected';

export interface Link {
  text: string;
  href: string;
}

export interface CalendarEvent {
  id: string; // unique; used as the anchor on its category page
  date: Day;
  endDate?: Day;
  time?: string; // start, UK local time, 24-hour HH:MM
  city: Place;
  place?: string; // required for 'world' (e.g. "Melbourne, Australia")
  category: Category;
  title: string;
  summary: string;
  status?: Status; // none = confirmed
  basis?: string; // required when expected
  by?: string; // who publishes it, for the "According to HMRC" badge
  source?: Link; // required unless the date comes from a fixed yearly rule
  rule?: string; // a fixed yearly date with no publishing authority: shown instead of a source
  verified: Day; // when it was checked against the source
  isEvent?: boolean; // an event with attendees (fair, conference)
  icon?: IconName; // otherwise the category icon
}

/**
 * Safe links: a source may only point to these official domains (and their subdomains), always over https.
 * A link anywhere else breaks the build: adding a domain here is a decision, not an accident.
 */
export const SOURCE_DOMAINS = [
  'gov.uk', // HMRC, Companies House, GOV.UK, the NCSC (ncsc.gov.uk)
  'legislation.gov.uk',
  'parliament.uk',
  'ico.org.uk',
  'microsoft.com',
  'europa.eu',
  'coe.int',
  'saferinternet.org.uk',
  'infosecurityeurope.com',
  'techshowlondon.co.uk',
  'cybersecuritycloudexpo.com',
  'cybersecurityexpo.co.uk',
  'thesecurityevent.co.uk',
  'blackhat.com',
  'iasme.co.uk',
  'oracle.com',
  'cisco.com',
  'cabforum.org',
  'rsaconference.com',
  'defcon.org',
  'bsides.london',
  'olympia.co.uk',
  'worldbackupday.com',
] as const;
export const allowedSource = (href: string) => {
  try {
    const u = new URL(href);
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      SOURCE_DOMAINS.some((d) => u.hostname === d || u.hostname.endsWith(`.${d}`))
    );
  } catch {
    return false;
  }
};

// Microsoft's monthly security updates: the second Tuesday of each month (Microsoft's published schedule).
const PATCH_SOURCE: Link = { text: 'Microsoft Security Response Center', href: 'https://msrc.microsoft.com/update-guide' };
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function patchTuesdays(from: string, to: string): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  let [y, m] = from.split('-').map(Number);
  for (;;) {
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 = Sunday
    const day = 1 + ((2 - first + 7) % 7) + 7;
    const date = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (date > to) break;
    if (date >= from)
      out.push({
        id: `patch-tuesday-${y}-${String(m).padStart(2, '0')}`,
        date,
        city: 'world',
        place: 'Worldwide',
        category: 'cyber',
        title: 'Microsoft security updates',
        summary: `Microsoft's monthly security updates for ${MONTH_NAMES[m - 1]}. Plan to test and apply them within 14 days: Cyber Essentials requires it for high and critical fixes.`,
        by: 'Microsoft',
        source: PATCH_SOURCE,
        verified: '2026-12-16',
      });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

export const EVENTS: CalendarEvent[] = [
  ...(curated as CalendarEvent[]),
  ...patchTuesdays('2026-12-01', '2027-12-31'),
];

/**
 * Bank holidays are not a category: they show on every filter as a quiet line on the day, never as a chip
 * (there are only eight or nine a year in each nation). Their link goes straight to GOV.UK.
 */
export interface Holiday {
  id: string;
  date: Day;
  city: Place;
  title: string;
  summary: string;
  source: Link;
  verified: Day;
}
export const HOLIDAYS: Holiday[] = bankHolidays.events as Holiday[];
const HOLIDAY_REGION: Partial<Record<Place, string>> = { 'england-wales': 'England and Wales', scotland: 'Scotland', ni: 'Northern Ireland' };
/** "Christmas Day", or "St Andrew's Day (Scotland)" when it is not a holiday everywhere. */
export const holidayText = (h: Holiday) => (HOLIDAY_REGION[h.city] ? `${h.title} (${HOLIDAY_REGION[h.city]})` : h.title);

// Text for the notices (informative and free; the authority's date prevails; a channel for errors).
export const CALENDAR_NOTICE =
  'This calendar is free and for information only; it is not tax, legal or financial advice. The date that counts is the one the authority or organiser publishes: check it at the source linked from each entry before you act. If you spot an error, tell us and we will correct it:';
export const EXPECTED_NOTICE =
  'Expected date: the authority has not published the official date yet. We worked it out from the usual rule and will replace it as soon as the official date is out. It is not a commitment: do not rely on it without checking.';

// ── Build-time validation ────────────────────────────────────────────────────
const isDay = (f: unknown) => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(`${f}T12:00:00Z`));
{
  const ids = new Set<string>();
  for (const e of EVENTS) {
    const at = `calendar: event "${e.id}"`;
    if (ids.has(e.id)) throw new Error(`${at} is repeated`);
    ids.add(e.id);
    if (!/^[a-z0-9-]+$/.test(e.id)) throw new Error(`${at}: id has characters that are not allowed`);
    if (!isDay(e.date) || (e.endDate && !isDay(e.endDate))) throw new Error(`${at}: invalid date`);
    if (e.endDate && e.endDate < e.date) throw new Error(`${at}: ends before it starts`);
    if (e.time !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)) throw new Error(`${at}: time must be HH:MM`);
    if (!isDay(e.verified)) throw new Error(`${at}: no check date`);
    if (!(e.city in PLACES)) throw new Error(`${at}: unknown place "${e.city}"`);
    if (!(e.category in CATEGORIES)) throw new Error(`${at}: unknown category "${e.category}"`);
    if (!e.source && !e.rule) throw new Error(`${at}: no source and no yearly rule`);
    if (e.source && (!e.source.text || !allowedSource(e.source.href))) throw new Error(`${at}: source outside the allowed official domains (${e.source.href})`);
    if (!e.title || !e.summary) throw new Error(`${at}: no title or summary`);
    if (/[—]/.test(e.title + e.summary)) throw new Error(`${at}: uses an em dash`);
    if (e.status === 'expected' && !e.basis) throw new Error(`${at}: expected without a "basis"`);
    if (e.status !== 'expected' && e.basis) throw new Error(`${at}: confirmed with a "basis"; drop the basis once it is official`);
    if (e.city === 'world' && !e.place) throw new Error(`${at}: worldwide event without a "place"`);
  }
  for (const h of HOLIDAYS) {
    const at = `calendar: bank holiday "${h.id}"`;
    if (ids.has(h.id)) throw new Error(`${at} is repeated`);
    ids.add(h.id);
    if (!isDay(h.date) || !isDay(h.verified)) throw new Error(`${at}: invalid date`);
    if (!(h.city in PLACES)) throw new Error(`${at}: unknown place "${h.city}"`);
    if (!h.title || !h.source?.text || !allowedSource(h.source.href)) throw new Error(`${at}: no title or a source outside the allowed domains`);
  }
}

// ── Queries ──────────────────────────────────────────────────────────────────
export const sorted = [...EVENTS].sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '') || a.title.localeCompare(b.title));
export const monthOf = (d: string) => d.slice(0, 7);
export const touchesMonth = (e: CalendarEvent, month: string) => monthOf(e.date) <= month && month <= monthOf(e.endDate ?? e.date);

const UK_SCOPES: Place[] = ['uk', 'england-wales', 'england', 'wales', 'scotland', 'ni'];
export function scopesOf(city: City): Place[] {
  const n = NATION[city];
  return ['uk', 'world', n, city, ...(n === 'england' || n === 'wales' ? (['england-wales'] as Place[]) : [])];
}
export const matchesCity = (e: CalendarEvent, f: CityFilter) =>
  f === 'all' ? true : f === 'uk-wide' ? UK_SCOPES.includes(e.city) : f === 'worldwide' ? e.city === 'world' : scopesOf(f).includes(e.city);

/** Bank holidays that apply to the chosen city filter on one day (all of them on "All cities"; none on "Worldwide"). */
export const holidaysOn = (day: string, city: CityFilter) =>
  HOLIDAYS.filter((h) => h.date === day && (city === 'worldwide' ? false : city === 'all' || city === 'uk-wide' ? true : scopesOf(city).includes(h.city)));
export const holidaysIn = (month: string, city: CityFilter) =>
  HOLIDAYS.filter((h) => monthOf(h.date) === month).filter((h) => holidaysOn(h.date, city).includes(h));

export const filterEvents = (o: { city: CityFilter; category: Category | 'all'; month?: string }) =>
  sorted.filter(
    (e) =>
      matchesCity(e, o.city) &&
      (o.category === 'all' || e.category === o.category) &&
      (!o.month || touchesMonth(e, o.month)),
  );

/** The month of the build: what the home page and /calendar/ open on. */
export const FIRST_MONTH = new Date().toISOString().slice(0, 7);
/** Months the calendar covers: up to three months back (what already happened) to the last month with events. */
export const MONTHS: string[] = (() => {
  const [cy, cm] = FIRST_MONTH.split('-').map(Number);
  const back = new Date(Date.UTC(cy, cm - 4, 1)).toISOString().slice(0, 7);
  const earliest = sorted.length ? monthOf(sorted[0].date) : FIRST_MONTH;
  const start = earliest > back ? (earliest < FIRST_MONTH ? earliest : FIRST_MONTH) : back;
  const end = sorted.reduce((m, e) => (monthOf(e.endDate ?? e.date) > m ? monthOf(e.endDate ?? e.date) : m), start);
  const out: string[] = [];
  let [y, m] = start.split('-').map(Number);
  for (;;) {
    const k = `${y}-${String(m).padStart(2, '0')}`;
    out.push(k);
    if (k >= end) break;
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
})();

export const monthName = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
};
export const longDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTH_NAMES[m - 1]} ${y}`;
};
export const longRange = (e: CalendarEvent) => {
  if (!e.endDate || e.endDate === e.date) return longDate(e.date);
  const [y1, m1, d1] = e.date.split('-').map(Number);
  const [y2, m2, d2] = e.endDate.split('-').map(Number);
  if (y1 === y2 && m1 === m2) return `${d1} to ${d2} ${MONTH_NAMES[m1 - 1]} ${y1}`;
  return `${longDate(e.date)} to ${longDate(e.endDate)}`;
};
export const whenText = (e: CalendarEvent) => (e.time ? `${longRange(e)}, ${e.time}` : longRange(e));

/** Weeks of the month, Monday to Sunday; null = empty cell. */
export const weeksOf = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
};
export const isoDay = (month: string, d: number) => `${month}-${String(d).padStart(2, '0')}`;
export const happensOn = (e: CalendarEvent, day: string) => e.date <= day && day <= (e.endDate ?? e.date);

export const filterPath = (city: CityFilter, category: Category | 'all', month: string) => `/calendar/${city}/${category}/${month}/`;
export const categoryPath = (c: Category) => `/calendar/category/${c}/`;
export const eventPath = (e: CalendarEvent) => `${categoryPath(e.category)}#${e.id}`;

export const whereText = (e: CalendarEvent) => (e.place && (e.city === 'world' || !CITIES.includes(e.city as City)) ? e.place : PLACES[e.city]);
export const iconOf = (e: CalendarEvent): IconName => e.icon ?? CATEGORY_ICON[e.category];
export const isExpected = (e: CalendarEvent) => e.status === 'expected';
export const isPast = (e: CalendarEvent, today = new Date().toISOString().slice(0, 10)) => (e.endDate ?? e.date) < today;
export const timeText = (e: CalendarEvent) => (e.time ? `${e.time} UK time` : '');
export const badge = (e: CalendarEvent) => (isExpected(e) ? 'Expected date' : e.by ? `According to ${e.by}` : e.rule ? 'Yearly date' : 'Confirmed date');
export const categoriesWithEvents = () => (Object.keys(CATEGORIES) as Category[]).filter((c) => EVENTS.some((e) => e.category === c));

/**
 * What a day cell shows. A long span (more than 4 days) would fill the month, so only the first day ("starts"),
 * the last day ("due" for deadlines, "ends" otherwise) and, if neither falls in the month, the 1st ("continues").
 */
export const markForDay = (e: CalendarEvent, day: string, month: string): null | '' | 'starts' | 'due' | 'ends' | 'continues' => {
  if (!happensOn(e, day)) return null;
  const end = e.endDate ?? e.date;
  const days = (Date.parse(`${end}T12:00:00Z`) - Date.parse(`${e.date}T12:00:00Z`)) / 86_400_000 + 1;
  if (days <= 4) return '';
  if (day === e.date) return 'starts';
  if (day === end) return e.category === 'finance' ? 'due' : 'ends';
  // "continues" only for spans that really run every day (deadlines); a month-long campaign would read as noise.
  if (e.category === 'finance' && monthOf(e.date) !== month && monthOf(end) !== month && day === `${month}-01`) return 'continues';
  return null;
};
