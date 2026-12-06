/** Rewrite local seed image hosts to the live BMC CDN. */
export function mediaUrl(url?: string | null): string | null {
  if (!url) return null;
  return url
    .replace(/^https?:\/\/localhost:8080\//i, 'https://beardmancompany.com/')
    .replace(/^assets\/hq\//, 'https://beardmancompany.com/assets/hq/');
}

export function inr(paise: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100);
}
