import prisma from '@/lib/db';
import { ProductPublishForm } from './ProductPublishForm';
import { BulkUploadPanel } from './BulkUploadPanel';

export const dynamic = 'force-dynamic';

function inr(paise: number) {
  return `₹${(paise / 100).toFixed(0)}`;
}

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { variants: true, collection: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold">Products</h1>
      <p className="mt-2 text-sm text-stone">Set status to available and price/stock on variants to enable Add to cart on the site.</p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-stone/30 text-xs uppercase tracking-wider text-stone">
            <tr>
              <th className="py-3 pr-4">Product</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Variants</th>
              <th className="py-3">Publish</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const priced = p.variants.filter((v) => v.price > 0);
              return (
                <tr key={p.id} className="border-b border-stone/10 align-top">
                  <td className="py-4 pr-4">
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-stone">{p.sku} · {p.collection.name}</div>
                  </td>
                  <td className="py-4 pr-4">
                    <span className={p.status === 'available' ? 'text-signal' : 'text-stone'}>{p.status}</span>
                  </td>
                  <td className="py-4 pr-4 text-xs text-stone">
                    {p.variants.length} total
                    {priced.length > 0 && (
                      <div className="mt-1 text-paper">
                        from {inr(Math.min(...priced.map((v) => v.price)))} · stock{' '}
                        {priced.reduce((s, v) => s + v.stock, 0)}
                      </div>
                    )}
                  </td>
                  <td className="py-4">
                    <ProductPublishForm productId={p.id} status={p.status} variants={p.variants.map((v) => ({ id: v.id, name: v.name, size: v.size, price: v.price, stock: v.stock }))} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <BulkUploadPanel />
    </div>
  );
}
