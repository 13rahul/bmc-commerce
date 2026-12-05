'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';

type CartItem = {
  variantId: string;
  productId: string;
  name: string;
  colour: string;
  size: string;
  price: number;
  qty: number;
  image?: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const CART_KEY = 'bmc-cart';

function loadCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

function inr(paise: number) {
  return `₹${(paise / 100).toFixed(2)}`;
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [razorpayOn, setRazorpayOn] = useState(false);
  const [doneOrderId, setDoneOrderId] = useState<string | null>(null);
  const total = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);

  useEffect(() => {
    setCart(loadCart());
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((d) => setRazorpayOn(!!d.enabled))
      .catch(() => setRazorpayOn(false));
  }, []);

  async function payWithRazorpay(orderId: string) {
    const res = await fetch('/api/payments/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(typeof data.error === 'string' ? data.error : 'Payment init failed');
    }
    const pay = await res.json();
    if (!window.Razorpay) throw new Error('Razorpay script not loaded');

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
        modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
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

      if (razorpayOn) {
        await payWithRazorpay(orderId);
        setMsg(`Payment successful. Order ${orderId}`);
      } else {
        setMsg(`Order placed (pending payment). Order ${orderId}. Add Razorpay keys to enable UPI/cards.`);
      }

      localStorage.setItem(CART_KEY, '[]');
      setCart([]);
      setDoneOrderId(orderId);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-5xl gap-10 px-6 py-12 lg:grid-cols-2">
      {razorpayOn && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />}
      <section>
        <h1 className="font-display text-3xl font-extrabold">Checkout</h1>
        <p className="mt-2 text-sm text-stone">
          Guest checkout. {razorpayOn ? 'Pay securely with Razorpay (UPI / cards).' : 'Razorpay keys not set — orders stay pending until you pay in admin or add keys.'}
        </p>
        {doneOrderId ? (
          <div className="mt-8 space-y-4 rounded border border-stone/20 bg-forest/40 p-6">
            <p className="text-signal">{msg}</p>
            <Link className="inline-block rounded bg-signal px-4 py-2 font-semibold text-night" href={`/account/orders`}>
              View orders
            </Link>
            <Link className="ml-3 text-sm underline" href={process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:8080/'}>
              Back to site
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 grid gap-3">
            <input name="name" required placeholder="First name" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            <input name="lastname" placeholder="Last name" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            <input name="email" type="email" required placeholder="Email" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            <input name="phone" required placeholder="Phone" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            <input name="address" required placeholder="Address" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            <input name="apartment" placeholder="Apartment / landmark" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            <div className="grid grid-cols-2 gap-3">
              <input name="city" required placeholder="City" className="rounded border border-stone/30 bg-forest px-3 py-2" />
              <input name="postalCode" required placeholder="PIN" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            </div>
            <input name="state" placeholder="State" className="rounded border border-stone/30 bg-forest px-3 py-2" />
            <button disabled={busy || !cart.length} className="mt-2 rounded bg-signal py-3 font-semibold text-night" type="submit">
              {busy ? 'Processing…' : razorpayOn ? `Pay ${inr(total)}` : `Place order · ${inr(total)}`}
            </button>
            {msg && !doneOrderId && <p className="text-sm text-signal">{msg}</p>}
          </form>
        )}
      </section>
      <section>
        <h2 className="font-display text-xl font-bold">Your bag</h2>
        {!cart.length && !doneOrderId && <p className="mt-4 text-stone">Cart is empty. Add items from the site.</p>}
        <ul className="mt-4 space-y-3">
          {cart.map((i) => (
            <li key={i.variantId} className="flex gap-3 border-b border-stone/10 pb-3">
              {i.image && <img src={i.image} alt="" className="h-16 w-16 object-cover" />}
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
        <p className="mt-6 text-xs text-stone">
          <Link href="/shipping" className="underline">Shipping</Link>
          {' · '}
          <Link href="/returns" className="underline">Returns</Link>
          {' · '}
          <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </section>
    </main>
  );
}
