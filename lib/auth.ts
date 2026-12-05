import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth-options';

export async function getSession() {
  return getServerSession(authOptions);
}

export async function isAdmin(): Promise<boolean> {
  const session = await getSession();
  return (session as { user?: { role?: string } } | null)?.user?.role === 'admin';
}

export async function requireAdmin() {
  const admin = await isAdmin();
  if (!admin) throw new Error('Admin access required');
  return true;
}
