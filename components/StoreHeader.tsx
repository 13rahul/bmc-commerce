'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cartCount } from '@/lib/cart';

export function StoreHeader() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(cartCount());
    sync();
    window.addEventListener('bmc-cart', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('bmc-cart', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="font-display text-lg font-extrabold tracking-wide text-paper sm:text-xl">
          BEARD MAN COMPANY
        </Link>
        <nav className="flex items-center gap-4 text-sm text-stone sm:gap-6">
          <Link className="hover:text-paper" href="/#shop">
            Shop
          </Link>
          <Link className="hover:text-paper" href="/login">
            Account
          </Link>
          <Link
            className="relative rounded bg-signal px-3 py-1.5 font-semibold text-night hover:brightness-110"
            href="/checkout"
          >
            Cart
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-paper px-1 text-[11px] font-bold text-night">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
