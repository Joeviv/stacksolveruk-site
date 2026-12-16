// Weather estimate and moon phases for the calendar.
//   - Weather: src/data/weather.json, written by scripts/weather.mjs from MET Norway (CC BY 4.0) in every Amplify build;
//     a schedule rebuilds the site every Sunday. A forecast issued more than two days before the build is not shown.
//   - Moon: the four main phases, computed here (Meeus, Astronomical Algorithms, chapter 49; accurate to a few minutes).
//     No data, no network: it never goes stale.
import weather from './weather.json';
import type { City, CityFilter } from './agenda';

export type Sky = 'clear' | 'partly' | 'cloudy' | 'rain' | 'snow';
export interface DayWeather {
  day: string;
  low: number;
  high: number;
  mm: number;
  sky: Sky;
}

const BUILD = new Date();
const issued = new Date(weather.issued);
/** True when the forecast is fresh enough to show (issued at most two days before this build). */
export const WEATHER_FRESH = BUILD.getTime() - issued.getTime() < 2 * 86_400_000 && BUILD.getTime() >= issued.getTime() - 3_600_000;
export const WEATHER_ISSUED = issued;
export const WEATHER_SOURCE = weather.source;
export const WEATHER_LICENCE = weather.licence;

/** Which city's weather a calendar filter shows: the city itself, London for the whole UK, nothing for "Worldwide". */
export const weatherCity = (f: CityFilter): City | null => (f === 'worldwide' ? null : f === 'all' || f === 'uk-wide' ? 'london' : f);

export function weatherFor(f: CityFilter): Map<string, DayWeather> {
  const city = weatherCity(f);
  const days = (city && WEATHER_FRESH ? ((weather.cities as Record<string, DayWeather[]>)[city] ?? []) : []) as DayWeather[];
  return new Map(days.map((d) => [d.day, d]));
}

// Tiny line icons for the sky (stroke, currentColor).
export const SKY_ICON: Record<Sky, string[]> = {
  clear: ['M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8', 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'],
  partly: ['M8 3v1.5M3.5 5.5l1 1M2 10h1.5', 'M5.5 11a3 3 0 0 1 5.2-2.6', 'M9 20h8a4 4 0 0 0 0-8a5 5 0 0 0-9.6 1.5A3.3 3.3 0 0 0 9 20z'],
  cloudy: ['M7 19h10a4.5 4.5 0 0 0 0-9a6 6 0 0 0-11.5 2A3.5 3.5 0 0 0 7 19z'],
  rain: ['M7 15h10a4 4 0 0 0 0-8a5.5 5.5 0 0 0-10.5 1.8A3.1 3.1 0 0 0 7 15z', 'M8 18l-1 3M12 18l-1 3M16 18l-1 3'],
  snow: ['M7 14h10a4 4 0 0 0 0-8a5.5 5.5 0 0 0-10.5 1.8A3.1 3.1 0 0 0 7 14z', 'M8 18v.01M12 20v.01M16 18v.01M10 22v.01M14 22v.01'],
};

export const SKY_TEXT: Record<Sky, string> = { clear: 'clear', partly: 'sunny spells', cloudy: 'cloudy', rain: 'rain', snow: 'snow' };

// ── Moon ─────────────────────────────────────────────────────────────────────
export type Phase = 'new' | 'first' | 'full' | 'last';
export const PHASE_TEXT: Record<Phase, string> = { new: 'New moon', first: 'First quarter', full: 'Full moon', last: 'Last quarter' };
/** The lit part of the moon on a 12 × 12 box (ring of radius 4.6 drawn separately); a new moon has none. */
export const moonPath = (p: Phase) =>
  p === 'full' ? 'M6 1.4a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0-9.2z' : p === 'first' ? 'M6 1.4a4.6 4.6 0 0 1 0 9.2z' : p === 'last' ? 'M6 1.4a4.6 4.6 0 0 0 0 9.2z' : '';

const rad = (d: number) => (d * Math.PI) / 180;
/** Julian Ephemeris Day of the phase for lunation k (k + 0 new, .25 first quarter, .5 full, .75 last quarter). */
function phaseJde(k: number): number {
  const T = k / 1236.85;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T ** 2 - 0.00000015 * T ** 3 + 0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T ** 2;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T ** 2 - 0.00000011 * T ** 3);
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T ** 2 + 0.00001238 * T ** 3 - 0.000000058 * T ** 4);
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T ** 2 - 0.00000227 * T ** 3 + 0.000000011 * T ** 4);
  const O = rad(124.7746 - 1.56375588 * k + 0.0020672 * T ** 2 + 0.00000215 * T ** 3);
  const s = Math.sin;
  const frac = Math.round((k - Math.floor(k)) * 4) % 4;
  if (frac === 0 || frac === 2) {
    const full = frac === 2;
    jde +=
      (full ? -0.40614 : -0.4072) * s(Mp) +
      (full ? 0.17302 : 0.17241) * E * s(M) +
      (full ? 0.01614 : 0.01608) * s(2 * Mp) +
      (full ? 0.01043 : 0.01039) * s(2 * F) +
      (full ? 0.00734 : 0.00739) * E * s(Mp - M) -
      (full ? 0.00515 : 0.00514) * E * s(Mp + M) +
      (full ? 0.00209 : 0.00208) * E * E * s(2 * M) -
      0.00111 * s(Mp - 2 * F) -
      0.00057 * s(Mp + 2 * F) +
      0.00056 * E * s(2 * Mp + M) -
      0.00042 * s(3 * Mp) +
      0.00042 * E * s(M + 2 * F) +
      0.00038 * E * s(M - 2 * F) -
      0.00024 * E * s(2 * Mp - M) -
      0.00017 * s(O);
  } else {
    jde +=
      -0.62801 * s(Mp) +
      0.17172 * E * s(M) -
      0.01183 * E * s(Mp + M) +
      0.00862 * s(2 * Mp) +
      0.00804 * s(2 * F) +
      0.00454 * E * s(Mp - M) +
      0.00204 * E * E * s(2 * M) -
      0.0018 * s(Mp - 2 * F) -
      0.0007 * s(Mp + 2 * F) -
      0.0004 * s(3 * Mp) -
      0.00034 * E * s(2 * Mp - M) +
      0.00032 * E * s(M + 2 * F) +
      0.00032 * E * s(M - 2 * F) -
      0.00028 * E * E * s(Mp + 2 * M) +
      0.00027 * E * s(2 * Mp + M) -
      0.00017 * s(O);
    const W = 0.00306 - 0.00038 * E * Math.cos(M) + 0.00026 * Math.cos(Mp) - 0.00002 * Math.cos(Mp - M) + 0.00002 * Math.cos(Mp + M) + 0.00002 * Math.cos(2 * F);
    jde += frac === 1 ? W : -W;
  }
  return jde;
}
const jdeToDate = (jde: number) => new Date((jde - 2440587.5) * 86_400_000 - 69_000); // TT to UTC: about 69 s

export interface MoonPhase {
  phase: Phase;
  at: Date;
  day: string; // UK date
  time: string; // UK time HH:MM
}
/** Main moon phases between two days (inclusive), in UK dates and times. */
export function moonPhases(from: string, to: string): MoonPhase[] {
  const start = new Date(`${from}T00:00:00Z`);
  const y = start.getUTCFullYear() + start.getUTCMonth() / 12;
  const out: MoonPhase[] = [];
  const PH: Phase[] = ['new', 'first', 'full', 'last'];
  for (let k = Math.floor((y - 2000) * 12.3685) - 1; ; k += 0.25) {
    const at = jdeToDate(phaseJde(k));
    const day = at.toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });
    if (day > to) break;
    if (day >= from) {
      const time = at.toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' });
      out.push({ phase: PH[Math.round((k - Math.floor(k)) * 4) % 4], at, day, time });
    }
  }
  return out;
}
