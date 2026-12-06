import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { AddToCart } from '@/components/AddToCart';
import { getProductBySlug, getShopProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await getShopProducts())
    .filter((p) => p.collectionId === product.collectionId && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <p className="text-sm text-stone">
          <Link href="/" className="hover:text-paper">
            Shop
          </Link>
          <span className="mx-2 opacity-40">/</span>
          <span>{product.collection?.name}</span>
        </p>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/5] bg-gradient-to-br from-forest to-night">
            {product.frontImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.frontImage}
                alt={product.alt || product.name}
                className="h-full w-full object-contain p-6"
              />
            ) : null}
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-earth">{product.collection?.name}</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-wide text-paper sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2 text-stone">{product.type}</p>
            {product.copy && <p className="mt-5 max-w-md text-sm leading-relaxed text-stone">{product.copy}</p>}
            <div className="mt-8">
              <AddToCart
                productId={product.id}
                productName={product.name}
                frontImage={product.frontImage}
                status={product.status}
                variants={product.variants}
              />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-12">
            <h2 className="font-display text-2xl font-extrabold">More from {product.collection?.name}</h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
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
      </main>
      <StoreFooter />
    </div>
  );
}
