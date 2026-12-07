import prisma from '@/lib/db';

/** Customer-visible orders: own userId, plus guest orders with same email created after account signup. */
export async function customerOrderWhere(userId: string, email: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { createdAt: true },
  });
  const createdAt = user?.createdAt || new Date(0);
  return {
    OR: [
      { userId },
      {
        userId: null,
        email: email.toLowerCase().trim(),
        createdAt: { gte: createdAt },
      },
    ],
  };
}

export async function backfillGuestOrders(userId: string, email: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { createdAt: true },
  });
  if (!user) return;
  await prisma.order.updateMany({
    where: {
      userId: null,
      email: email.toLowerCase().trim(),
      createdAt: { gte: user.createdAt },
    },
    data: { userId },
  });
}
