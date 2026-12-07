/** Only allow same-origin relative paths (block open redirects). */
export function safeCallbackUrl(raw: string | null | undefined, fallback: string) {
  if (!raw) return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//')) return fallback;
  if (raw.includes('\\') || raw.includes('\n') || raw.includes('\r')) return fallback;
  return raw;
}
