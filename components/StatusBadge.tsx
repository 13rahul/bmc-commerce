import { statusLabel, statusTone } from '@/lib/format';

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusTone(status)}`}>
      {statusLabel(status)}
    </span>
  );
}
