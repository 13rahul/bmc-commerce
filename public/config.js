/* Site configuration — original BMC frontend.
   On this Hostinger Node demo, commerce APIs are same-origin. */
export const SIGNUP_ENDPOINT = '';
function defaultApiBase() {
  if (typeof window === 'undefined') return '';
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return 'http://localhost:3000';
  return window.location.origin;
}
export const API_BASE = (typeof window !== 'undefined' && window.BMC_API_BASE) || defaultApiBase();

export async function signup(email, source) {
  if (!SIGNUP_ENDPOINT) return { ok: false, closed: true };
  try {
    const r = await fetch(SIGNUP_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, source, website: '' }),
    });
    return { ok: r.ok };
  } catch {
    return { ok: false };
  }
}
export const SIGNUP_MSG = {
  ok: 'You are on the list. We will email you when it drops.',
  closed: 'Sign-ups open very soon. Check back shortly.',
  fail: 'We could not sign you up just now. Please try again in a moment.',
  invalid: 'Enter a valid email address, like name@example.com.',
};
