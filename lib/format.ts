import { inr } from '@/lib/media';

export { inr };

export function formatDate(d: Date | string) {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function shortId(id: string) {
  return id.slice(-10).toUpperCase();
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    pending: 'Pending payment',
    paid: 'Paid',
    packing: 'Packing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    available: 'Available',
    'coming-soon': 'Coming soon',
    draft: 'Draft',
    'sold-out': 'Sold out',
    archived: 'Archived',
  };
  return map[status] || status;
}

export function statusTone(status: string): string {
  switch (status) {
    case 'paid':
    case 'delivered':
    case 'available':
      return 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30';
    case 'packing':
    case 'shipped':
      return 'bg-sky-500/15 text-sky-300 ring-sky-500/30';
    case 'pending':
    case 'coming-soon':
      return 'bg-amber-500/15 text-amber-200 ring-amber-500/30';
    case 'cancelled':
    case 'sold-out':
    case 'archived':
      return 'bg-rose-500/15 text-rose-300 ring-rose-500/30';
    default:
      return 'bg-stone/10 text-stone ring-stone/20';
  }
}
