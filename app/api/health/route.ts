import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET() {
  try {
    const [products, users] = await Promise.all([
      prisma.product.count(),
      prisma.user.count(),
    ]);
    return NextResponse.json({ ok: true, products, users });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
