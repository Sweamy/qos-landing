// first touch (utm_*, ref, promo) for qos.plus.
// the telegram login on /login reads localStorage "qos_first_touch" in this same
// shape (lms templates/includes/tg_login/login_tg.js), so a visit to the landing
// counts even when the visitor clicks a plain link. first touch wins for 30 days.

const KEY = "qos_first_touch";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ref", "promo"];

function clip(value) {
  return String(value || "").trim().slice(0, 140);
}

function fromUrl() {
  // the build renders the pages without a browser
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const out = {};
  for (const key of KEYS) {
    const value = clip(params.get(key));
    if (value) out[key] = value;
  }
  return out;
}

function readStored() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "null");
    const at = data && Date.parse(data.captured_at);
    if (at && Date.now() - at < TTL_MS) return data;
  } catch (e) {
    // private mode or broken json: act as if nothing is stored
  }
  return null;
}

// call once on load: keeps this visit's params unless an earlier touch is stored
export function captureFirstTouch() {
  const url = fromUrl();
  if (!Object.keys(url).length || readStored()) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ captured_at: new Date().toISOString(), ...url }));
  } catch (e) {
    // storage blocked: the login link still carries the params
  }
}

// what we know: the stored first touch, else this page's params
export function firstTouch() {
  const stored = readStored();
  const source = {};
  const base = stored || fromUrl();
  for (const key of KEYS) {
    const value = clip(base[key]);
    if (value) source[key] = value;
  }
  return source;
}

// /login with the first touch on it, for browsers where localStorage doesn't stick
export function loginUrl() {
  const query = new URLSearchParams(firstTouch()).toString();
  return "https://qos.plus/login" + (query ? "?" + query : "");
}
