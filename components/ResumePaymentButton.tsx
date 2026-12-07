'use client';

import { useState } from 'react';
import Script from 'next/script';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

async function waitForRazorpay(ms = 8000) {
  const start = Date.now();
  while (!window.Razorpay) {
    if (Date.now() - start > ms) throw new Error('Razorpay not loaded');
    await new Promise((r) => setTimeout(r, 100));
  }
}

export function ResumePaymentButton({
  orderId,
  checkoutToken,
}: {
  orderId: string;
  checkoutToken: string;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [enabled, setEnabled] = useState(false);

  async function onPay() {
    setBusy(true);
    setMsg('');
    try {
      const cfg = await fetch('/api/payments/config').then((r) => r.json());
      if (!cfg.enabled) throw new Error('Payments not configured');
      await waitForRazorpay();
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, checkoutToken }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(typeof data.error === 'string' ? data.error : 'Could not start payment');
      }
      const pay = await res.json();
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay!({
          key: pay.keyId,
          amount: pay.amount,
          currency: pay.currency,
          name: pay.name,
          description: pay.description,
          order_id: pay.razorpayOrderId,
          prefill: pay.prefill,
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const verify = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId,
                  checkoutToken,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              if (!verify.ok) throw new Error('Verification failed');
              resolve();
            } catch (e) {
              reject(e);
            }
          },
          modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
        });
        rzp.open();
      });
      window.location.reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Payment failed');
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-2">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setEnabled(true)}
      />
      <button
        type="button"
        disabled={busy || !enabled}
        onClick={onPay}
        className="rounded bg-signal px-4 py-2 text-sm font-semibold text-night disabled:opacity-50"
      >
        {busy ? 'Opening payment…' : 'Resume payment'}
      </button>
      {msg && <p className="text-sm text-signal">{msg}</p>}
    </div>
  );
}
