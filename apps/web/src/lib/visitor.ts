const ID_KEY = "visitor-id";
const OWNER_KEY = "visitor-is-owner";

/** Marks this browser as the site owner's, so their own visits aren't counted. */
export function ignoreOwnVisits() {
  try {
    localStorage.setItem(OWNER_KEY, "1");
  } catch {
    // Storage is blocked: nothing to remember.
  }
}

/**
 * A random id for this browser, or null when it shouldn't be counted. It says nothing about the
 * person. (Not crypto.randomUUID, which is missing when the site is served over plain HTTP.)
 */
export function visitorId(): string | null {
  try {
    if (navigator.webdriver || localStorage.getItem(OWNER_KEY)) return null;
    const known = localStorage.getItem(ID_KEY);
    if (known && /^[0-9a-f]{32}$/.test(known)) return known;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(ID_KEY, id);
    return id;
  } catch {
    return null;
  }
}
