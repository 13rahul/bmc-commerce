'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useSession } from 'next-auth/react';
import { loadCart, saveCart, type CartItem } from '@/lib/cart';
import { inr, mediaUrl } from '@/lib/media';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

async function waitForRazorpay(ms = 8000) {
  const start = Date.now();
  while (!window.Razorpay) {
    if (Date.now() - start > ms) throw new Error('Razorpay script not loaded');
    await new Promise((r) => setTimeout(r, 100));
  }
}

export default function CheckoutPage() {
  const { data: session } = useSession();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [razorpayOn, setRazorpayOn] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [doneOrderId, setDoneOrderId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const total = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);

  useEffect(() => {
    setCart(loadCart());
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((d) => setRazorpayOn(!!d.enabled))
      .catch(() => setRazorpayOn(false));
  }, []);

  useEffect(() => {
    if (session?.user) {
      if (session.user.name) setName(session.user.name);
      if (session.user.email) setEmail(session.user.email);
    }
  }, [session]);

  async function payWithRazorpay(orderId: string, checkoutToken: string) {
    await waitForRazorpay();
    const res = await fetch('/api/payments/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, checkoutToken }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(typeof data.error === 'string' ? data.error : 'Payment init failed');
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
            if (!verify.ok) throw new Error('Payment verification failed');
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        modal: { ondismiss: () => reject(new Error('Payment cancelled — order is pending; you can resume from Your orders')) },
      });
      rzp.open();
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cart.length) return;
    setBusy(true);
    setMsg('');
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: fd.get('email'),
          name: fd.get('name'),
          lastname: fd.get('lastname') || '',
          phone: fd.get('phone'),
          address: fd.get('address'),
          apartment: fd.get('apartment') || '',
          city: fd.get('city'),
          state: fd.get('state') || '',
          postalCode: fd.get('postalCode'),
          country: 'IN',
          items: cart.map((i) => ({ variantId: i.variantId, quantity: i.qty })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(typeof data.error === 'string' ? data.error : 'Checkout failed');
      }
      const data = await res.json();
      const orderId = data.order.id as string;
      const checkoutToken = data.checkoutToken as string;

      if (razorpayOn) {
        await payWithRazorpay(orderId, checkoutToken);
        setMsg(`Payment successful. Order ${orderId}`);
        saveCart([]);
        setCart([]);
      } else {
        setMsg(`Order placed (pending payment). Order ${orderId}.`);
        saveCart([]);
        setCart([]);
      }

      setDoneOrderId(orderId);
    } catch (err) {
      // Keep cart if payment dismissed / failed after order create
      setMsg(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-10 px-6 py-12 lg:grid-cols-2">
        <p className="lg:col-span-2">
          <Link href="/" className="text-sm text-stone hover:text-paper">
            ← Back to Beard Man Company
          </Link>
        </p>
        {razorpayOn && (
          <Script
            src="https://checkout.razorpay.com/v1/checkout.js"
            strategy="afterInteractive"
            onLoad={() => setScriptReady(true)}
          />
        )}
        <section>
          <h1 className="font-display text-3xl font-extrabold">Checkout</h1>
          <p className="mt-2 text-sm text-stone">
            {session?.user ? `Signed in as ${session.user.email}. ` : 'Guest checkout. '}
            {razorpayOn
              ? 'Pay securely with Razorpay (UPI / cards).'
              : 'Razorpay keys not set — orders stay pending until paid in admin or keys are added.'}
          </p>
          {doneOrderId ? (
            <div className="mt-8 space-y-4 border border-stone/20 bg-forest/40 p-6">
              <p className="text-signal">{msg}</p>
              <Link className="inline-block rounded bg-signal px-4 py-2 font-semibold text-night" href="/account/orders">
                View orders
              </Link>
              <Link className="ml-3 text-sm underline" href="/">
                Continue shopping
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-8 grid gap-3">
              <input
                name="name"
                required
                placeholder="First name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded border border-stone/30 bg-forest px-3 py-2"
              />
              <input name="lastname" placeholder="Last name" className="rounded border border-stone/30 bg-forest px-3 py-2" />
              <input
                name="email"
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded border border-stone/30 bg-forest px-3 py-2"
              />
              <input name="phone" required placeholder="Phone" className="rounded border border-stone/30 bg-forest px-3 py-2" />
              <input name="address" required placeholder="Address" className="rounded border border-stone/30 bg-forest px-3 py-2" />
              <input name="apartment" placeholder="Apartment / landmark" className="rounded border border-stone/30 bg-forest px-3 py-2" />
              <div className="grid grid-cols-2 gap-3">
                <input name="city" required placeholder="City" className="rounded border border-stone/30 bg-forest px-3 py-2" />
                <input name="postalCode" required placeholder="PIN" className="rounded border border-stone/30 bg-forest px-3 py-2" />
              </div>
              <input name="state" placeholder="State" className="rounded border border-stone/30 bg-forest px-3 py-2" />
              <button
                disabled={busy || !cart.length || (razorpayOn && !scriptReady)}
                className="mt-2 rounded bg-signal py-3 font-semibold text-night disabled:opacity-50"
                type="submit"
              >
                {busy ? 'Processing…' : razorpayOn ? `Pay ${inr(total)}` : `Place order · ${inr(total)}`}
              </button>
              {msg && !doneOrderId && <p className="text-sm text-signal">{msg}</p>}
            </form>
          )}
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">Your bag</h2>
          {!cart.length && !doneOrderId && (
            <p className="mt-4 text-stone">
              Cart is empty.{' '}
              <Link href="/" className="text-signal underline">
                Browse the shop
              </Link>
            </p>
          )}
          <ul className="mt-4 space-y-3">
            {cart.map((i) => (
              <li key={i.variantId} className="flex gap-3 border-b border-stone/10 pb-3">
                {i.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaUrl(i.image) || i.image} alt="" className="h-16 w-16 object-contain" />
                )}
                <div className="flex-1 text-sm">
                  <div className="font-semibold">{i.name}</div>
                  <div className="text-stone">
                    {i.colour} / {i.size} · qty {i.qty}
                  </div>
                </div>
                <div className="text-sm">{inr(i.price * i.qty)}</div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
