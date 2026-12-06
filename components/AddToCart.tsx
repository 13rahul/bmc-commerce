'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { addToCart } from '@/lib/cart';
import { inr, mediaUrl } from '@/lib/media';

type Variant = {
  id: string;
  name: string;
  hex: string | null;
  image: string | null;
  size: string | null;
  price: number;
  stock: number;
  ready: boolean;
};

export function AddToCart({
  productId,
  productName,
  frontImage,
  variants,
  status,
}: {
  productId: string;
  productName: string;
  frontImage: string | null;
  variants: Variant[];
  status: string;
}) {
  const router = useRouter();
  const colours = useMemo(() => {
    const map = new Map<string, Variant>();
    for (const v of variants) {
      if (!map.has(v.name)) map.set(v.name, v);
    }
    return [...map.values()];
  }, [variants]);

  const [colour, setColour] = useState(colours.find((c) => c.ready && c.price > 0)?.name || colours[0]?.name || '');
  const sizes = useMemo(
    () => variants.filter((v) => v.name === colour).map((v) => v.size || 'One Size'),
    [variants, colour],
  );
  const [size, setSize] = useState(sizes[0] || 'One Size');
  const [msg, setMsg] = useState('');

  const selected = variants.find((v) => v.name === colour && (v.size || 'One Size') === size);
  const canBuy = status === 'available' && !!selected && selected.ready && selected.stock > 0 && selected.price > 0;

  function onAdd() {
    if (!selected || !canBuy) return;
    addToCart({
      variantId: selected.id,
      productId,
      name: productName,
      colour: selected.name,
      size: selected.size || 'One Size',
      price: selected.price,
      image: mediaUrl(selected.image) || frontImage || undefined,
    });
    setMsg('Added to cart');
  }

  if (status !== 'available') {
    return (
      <div className="rounded border border-stone/20 bg-forest/40 p-4">
        <p className="font-display text-lg font-bold">Coming soon</p>
        <p className="mt-1 text-sm text-stone">This drop is not buyable yet. Check back when it goes live.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-stone">Colour</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {colours.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => {
                setColour(c.name);
                const nextSizes = variants.filter((v) => v.name === c.name).map((v) => v.size || 'One Size');
                setSize(nextSizes[0] || 'One Size');
              }}
              className={`border px-3 py-1.5 text-sm ${
                colour === c.name ? 'border-signal bg-signal/15 text-paper' : 'border-stone/30 text-stone'
              }`}
            >
              <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: c.hex || '#888' }} />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm text-stone">Size</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={`min-w-12 border px-3 py-1.5 text-sm ${
                size === s ? 'border-signal bg-signal text-night' : 'border-stone/30 text-stone'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <p className="font-display text-2xl font-extrabold text-paper">
        {selected?.price ? inr(selected.price) : '—'}
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!canBuy}
          onClick={onAdd}
          className="rounded bg-signal px-5 py-2.5 font-semibold text-night disabled:cursor-not-allowed disabled:opacity-40"
        >
          Add to cart
        </button>
        <button
          type="button"
          disabled={!canBuy}
          onClick={() => {
            onAdd();
            router.push('/checkout');
          }}
          className="rounded border border-stone/40 px-5 py-2.5 font-semibold text-paper disabled:opacity-40"
        >
          Buy now
        </button>
      </div>
      {msg && <p className="text-sm text-signal">{msg}</p>}
      {!canBuy && <p className="text-sm text-stone">This colour/size is out of stock for the demo.</p>}
    </div>
  );
}
