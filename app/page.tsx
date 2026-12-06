import Link from 'next/link';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { ProductCard } from '@/components/ProductCard';
import { getCollections, getShopProducts } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [products, collections] = await Promise.all([getShopProducts(), getCollections()]);
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const shop = products.slice(0, 12);
  const hero = featured[0] || products[0];

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />

      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 70% 40%, rgba(244,119,33,0.28), transparent 55%), linear-gradient(135deg, #0a100d 0%, #20382c 48%, #101612 100%)',
          }}
        />
        {hero?.frontImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hero.frontImage}
            alt=""
            className="pointer-events-none absolute -right-8 bottom-0 hidden h-[92%] max-w-[48%] object-contain opacity-70 md:block"
          />
        )}
        <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-24 sm:px-6 md:justify-center md:pb-24">
          <h1 className="store-reveal font-display text-5xl font-extrabold leading-[0.92] tracking-wide text-paper sm:text-6xl md:text-7xl lg:text-8xl">
            BEARD MAN
            <br />
            COMPANY
          </h1>
          <p className="store-reveal mt-5 max-w-md text-base text-stone delay-1 sm:text-lg">
            Expedition streetwear and grooming for people who leave the city behind.
          </p>
          <div className="store-reveal mt-8 flex flex-wrap gap-3 delay-2">
            <a
              href="#shop"
              className="rounded bg-signal px-5 py-3 font-semibold text-night hover:brightness-110"
            >
              Shop the drop
            </a>
            <Link
              href="/login"
              className="rounded border border-stone/40 px-5 py-3 font-semibold text-paper hover:border-paper"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-extrabold tracking-wide">Featured</h2>
            <a href="#shop" className="text-sm text-signal hover:underline">
              View all
            </a>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                slug={p.slug}
                name={p.name}
                type={p.type}
                status={p.status}
                frontImage={p.frontImage}
                collectionName={p.collection?.name}
                fromPrice={p.fromPrice}
                buyable={p.buyable}
              />
            ))}
          </div>
        </section>
      )}

      <section id="shop" className="scroll-mt-20 border-t border-white/10 bg-black/20">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-3xl font-extrabold tracking-wide">Shop</h2>
          <p className="mt-2 max-w-xl text-sm text-stone">
            Live demo catalogue — available pieces can go in the cart; the rest are coming soon.
          </p>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shop.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                slug={p.slug}
                name={p.name}
                type={p.type}
                status={p.status}
                frontImage={p.frontImage}
                collectionName={p.collection?.name}
                fromPrice={p.fromPrice}
                buyable={p.buyable}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl font-extrabold tracking-wide">Collections</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {collections
            .filter((c) => c._count.products > 0)
            .map((c) => (
              <div key={c.id} className="border border-white/10 bg-forest/30 px-4 py-5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-earth">No. {c.no}</p>
                <p className="mt-1 font-display text-xl font-bold">{c.name}</p>
                <p className="mt-2 text-sm text-stone">{c.line}</p>
              </div>
            ))}
        </div>
      </section>

      <StoreFooter />
    </div>
  );
}
