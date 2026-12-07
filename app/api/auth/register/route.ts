import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '@/lib/db';
import { checkRateLimit, clientIp } from '@/lib/rate-limit';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(80).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    const limited = checkRateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
    if (!limited.ok) {
      return NextResponse.json({ error: 'Too many registrations. Try later.' }, { status: 429 });
    }

    const body = await req.json();
    const data = schema.parse(body);
    const email = data.email.toLowerCase().trim();
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }
    const password = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password,
        name: data.name || null,
        role: 'user',
      },
      select: { id: true, email: true, name: true, role: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: 'Check your details (password min 8 characters)' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
