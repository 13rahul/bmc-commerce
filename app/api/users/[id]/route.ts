import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { isAdmin } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  role: z.enum(['user', 'admin']).optional(),
  name: z.string().nullable().optional(),
});

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await ctx.params;
  try {
    const body = patchSchema.parse(await req.json());
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(body.role != null ? { role: body.role } : {}),
        ...(body.name !== undefined ? { name: body.name } : {}),
      },
      select: { id: true, email: true, name: true, role: true },
    });
    return NextResponse.json({ user });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.flatten() }, { status: 400 });
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await ctx.params;
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
