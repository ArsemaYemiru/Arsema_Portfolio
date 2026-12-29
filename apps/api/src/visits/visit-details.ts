/** Pure helpers that turn request details into something readable. Nothing here identifies a person. */

const SOURCES: [RegExp, string][] = [
  [/(^|\.)(linkedin\.(com|android)|lnkd\.in)$/, 'LinkedIn'],
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|yandex\.[a-z]+)$/, 'Other search engine'],
  [/(^|\.)(facebook\.com|fb\.me)$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'X'],
  [/(^|\.)(t\.me|telegram\.org|telegram\.messenger)$/, 'Telegram'],
];

/** A known name or the site's host; null when they came directly (typed it, or an app that doesn't say). */
export function readSource(referrer: string | undefined): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (!host) return null;
    return SOURCES.find(([pattern]) => pattern.test(host))?.[1] ?? host.slice(0, 100);
  } catch {
    return null;
  }
}

export function readRef(ref: string | undefined): string | null {
  return ref?.replace(/\s+/g, ' ').trim().slice(0, 60) || null;
}

/** Cloudflare sends XX for unknown and T1 for Tor. */
export function readCountry(header: string | undefined): string | null {
  return header && /^[A-Z]{2}$/.test(header) && header !== 'XX' ? header : null;
}

export function describeDevice(ua: string): string {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : null;
  const kind = os === 'iPad' || (os === 'Android' && !/Mobile/.test(ua)) ? 'Tablet' : os === 'iPhone' || os === 'Android' ? 'Phone' : 'Computer';
  // Order matters: most browsers also claim to be Chrome or Safari.
  const browser = /LinkedInApp/.test(ua) ? 'LinkedIn app' : /Instagram/.test(ua) ? 'Instagram app' : /FBA[NV]/.test(ua) ? 'Facebook app' : /Edg/.test(ua) ? 'Edge' : /OPR|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : null;
  return [kind, os, browser].filter(Boolean).join(' · ');
}
