export type CartItem = {
  variantId: string;
  productId: string;
  name: string;
  colour: string;
  size: string;
  price: number;
  qty: number;
  image?: string;
};

export const CART_KEY = 'bmc-cart';

export function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]') as CartItem[];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('bmc-cart'));
}

export function cartCount(items: CartItem[] = loadCart()) {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function addToCart(item: Omit<CartItem, 'qty'> & { qty?: number }) {
  const cart = loadCart();
  const qty = item.qty ?? 1;
  const idx = cart.findIndex((c) => c.variantId === item.variantId);
  if (idx >= 0) cart[idx].qty += qty;
  else cart.push({ ...item, qty });
  saveCart(cart);
  return cart;
}
