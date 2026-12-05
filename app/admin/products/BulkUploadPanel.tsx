'use client';

import { useState } from 'react';

const SAMPLE = `[
  { "id": "liquid-metal-tee", "status": "available", "priceInr": 2499, "stock": 25, "colourway": "Chrome Black" }
]`;

export function BulkUploadPanel() {
  const [text, setText] = useState(SAMPLE);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setMsg('');
    try {
      const rows = JSON.parse(text);
      const res = await fetch('/api/admin/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Bulk failed');
      const ok = (data.results || []).filter((r: { ok: boolean }) => r.ok).length;
      setMsg(`Updated ${ok} row(s)`);
      location.reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Bulk failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-10 rounded border border-stone/20 bg-forest/30 p-4">
      <h2 className="font-display text-lg font-bold">Bulk update (JSON)</h2>
      <p className="mt-1 text-xs text-stone">Paste rows with id, optional status, priceInr, stock, colourway.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        className="mt-3 w-full rounded border border-stone/30 bg-night p-3 font-mono text-xs"
      />
      <button disabled={busy} onClick={run} className="mt-3 rounded bg-signal px-3 py-2 text-xs font-semibold text-night">
        {busy ? 'Applying…' : 'Apply bulk update'}
      </button>
      {msg && <p className="mt-2 text-xs text-stone">{msg}</p>}
    </div>
  );
}
