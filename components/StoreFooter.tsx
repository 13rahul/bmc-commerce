import Link from 'next/link';

export function StoreFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-black/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-lg font-extrabold tracking-wide">BEARD MAN COMPANY</p>
          <p className="mt-2 max-w-sm text-sm text-stone">
            Expedition streetwear and grooming — built for the road, not the mirror.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone">
          <Link className="hover:text-paper" href="/shipping">
            Shipping
          </Link>
          <Link className="hover:text-paper" href="/returns">
            Returns
          </Link>
          <Link className="hover:text-paper" href="/faq">
            FAQ
          </Link>
          <Link className="hover:text-paper" href="/privacy">
            Privacy
          </Link>
          <Link className="hover:text-paper" href="/terms">
            Terms
          </Link>
          <Link className="hover:text-paper" href="/admin">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
