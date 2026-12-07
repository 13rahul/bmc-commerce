/**
 * Upsert demo admin/customer without overwriting existing passwords.
 * Run only when SEED_DEMO_USERS=1 (not on every Hostinger build).
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function ensureUser(opts: {
  email: string;
  password: string;
  name: string;
  role: string;
}) {
  const email = opts.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`keep existing user ${email} (password unchanged)`);
    if (existing.role !== opts.role) {
      await prisma.user.update({ where: { email }, data: { role: opts.role } });
      console.log(`updated role → ${opts.role}`);
    }
    return;
  }
  const password = await bcrypt.hash(opts.password, 10);
  await prisma.user.create({
    data: { email, password, name: opts.name, role: opts.role },
  });
  console.log(`created ${opts.role} ${email}`);
}

async function main() {
  if (process.env.SEED_DEMO_USERS !== '1') {
    console.log('Skip ensure-demo-users (set SEED_DEMO_USERS=1 to run)');
    return;
  }
  await ensureUser({
    email: process.env.ADMIN_EMAIL || 'admin@beardmancompany.com',
    password: process.env.ADMIN_PASSWORD || 'DemoAdmin8807!',
    name: 'BMC Admin',
    role: 'admin',
  });
  await ensureUser({
    email: process.env.DEMO_CUSTOMER_EMAIL || 'customer@beardmancompany.com',
    password: process.env.DEMO_CUSTOMER_PASSWORD || 'Customer8807!',
    name: 'Demo Customer',
    role: 'user',
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
