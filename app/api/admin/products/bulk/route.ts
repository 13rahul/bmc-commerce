import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { isAdmin } from '@/lib/auth';

const rowSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['draft', 'coming-soon', 'available', 'sold-out', 'archived']).optional(),
  priceInr: z.number().nonnegative().optional(),
  stock: z.number().int().nonnegative().optional(),
  colourway: z.string().optional(),
});

/** CSV-like JSON bulk update: [{ id, status, priceInr, stock, colourway }] */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = await req.json();
    const rows = z.array(rowSchema).parse(body.rows ?? body);
    const results: { id: string; ok: boolean; error?: string }[] = [];

    for (const row of rows) {
      try {
        if (row.status) {
          await prisma.product.update({ where: { id: row.id }, data: { status: row.status } });
        }
        if (row.priceInr != null || row.stock != null) {
          const variants = await prisma.productVariant.findMany({ where: { productId: row.id } });
          const targets = row.colourway
            ? variants.filter((v) => v.name === row.colourway)
            : variants;
          await Promise.all(
            targets.map((v) =>
              prisma.productVariant.update({
                where: { id: v.id },
                data: {
                  ...(row.priceInr != null ? { price: Math.round(row.priceInr * 100) } : {}),
                  ...(row.stock != null ? { stock: row.stock } : {}),
                  ready: true,
                },
              })
            )
          );
        }
        results.push({ id: row.id, ok: true });
      } catch (err) {
        results.push({ id: row.id, ok: false, error: String(err) });
      }
    }

    return NextResponse.json({ results });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.flatten() }, { status: 400 });
    return NextResponse.json({ error: 'Bulk update failed' }, { status: 500 });
  }
}
