import Link from 'next/link';
import { inr } from '@/lib/media';

type Props = {
  id: string;
  slug: string;
  name: string;
  type: string;
  status: string;
  frontImage: string | null;
  collectionName?: string;
  fromPrice: number;
  buyable: boolean;
};

export function ProductCard({
  slug,
  name,
  type,
  status,
  frontImage,
  collectionName,
  fromPrice,
  buyable,
}: Props) {
  return (
    <Link href={`/product/${slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-forest to-night">
        {frontImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={frontImage}
            alt={name}
            className="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-[1.04]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone/60">No image</div>
        )}
        {status !== 'available' && (
          <span className="absolute left-3 top-3 bg-night/80 px-2 py-1 text-[10px] uppercase tracking-wider text-stone">
            Coming soon
          </span>
        )}
      </div>
      <div className="mt-3 space-y-1">
        {collectionName && <p className="text-[11px] uppercase tracking-[0.18em] text-earth">{collectionName}</p>}
        <h3 className="font-display text-base font-bold leading-snug text-paper group-hover:text-signal">{name}</h3>
        <p className="text-sm text-stone">{type}</p>
        <p className="text-sm font-semibold text-paper">
          {buyable && fromPrice > 0 ? `From ${inr(fromPrice)}` : status === 'available' ? 'Select options' : 'Notify soon'}
        </p>
      </div>
    </Link>
  );
}
