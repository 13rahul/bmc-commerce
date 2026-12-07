import { redirect } from 'next/navigation';
import { AccountShell } from '@/components/AccountShell';
import { getSession } from '@/lib/auth';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session?.user?.email) redirect('/login?callbackUrl=/account');

  return (
    <AccountShell email={session.user.email} name={session.user.name}>
      {children}
    </AccountShell>
  );
}
