import { getSession } from '@/lib/auth';
import { verifyCheckoutToken } from '@/lib/checkout-token';

type OrderLike = {
  id: string;
  email: string;
  userId: string | null;
};

/** Allow payment ops with checkout token or matching session. */
export async function authorizeOrderPayment(order: OrderLike, checkoutToken?: string | null) {
  if (verifyCheckoutToken(checkoutToken, order.id)) return true;
  const session = await getSession();
  if (!session?.user) return false;
  if (order.userId && order.userId === session.user.id) return true;
  if (session.user.email && session.user.email.toLowerCase() === order.email.toLowerCase()) return true;
  return false;
}
