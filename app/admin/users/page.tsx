import prisma from '@/lib/db';
import { UserRoleForm } from './UserRoleForm';
import { CreateUserForm } from './CreateUserForm';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-wide">Customers</h1>
      <p className="mt-2 text-sm text-stone">Registered accounts — promote staff to admin when needed.</p>
      <div className="mt-8">
        <CreateUserForm />
      </div>
      <table className="mt-10 w-full text-left text-sm">
        <thead className="border-b border-stone/30 text-xs uppercase tracking-wider text-stone">
          <tr>
            <th className="py-3 pr-4">Email</th>
            <th className="py-3 pr-4">Name</th>
            <th className="py-3 pr-4">Role</th>
            <th className="py-3">Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-stone/10">
              <td className="py-3 pr-4">{u.email}</td>
              <td className="py-3 pr-4 text-stone">{u.name || '—'}</td>
              <td className="py-3 pr-4">
                <UserRoleForm userId={u.id} role={u.role} />
              </td>
              <td className="py-3 text-stone">{u.createdAt.toISOString().slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
