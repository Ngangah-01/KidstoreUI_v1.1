import { api } from './api';

export function mapCartItem(item) {
  return {
    id: item.id,
    productId: item.productId,
    name: item.name,
    image: item.img,
    description: item.category || '',
    price: item.price,
    quantity: item.quantity,
    color: item.color || 'Default',
    stock: item.stock,
  };
}

export function mapCart(cart) {
  return {
    id: cart.id,
    items: (cart.items || []).map(mapCartItem),
    count: cart.totalItems ?? 0,
    subtotal: cart.subtotal ?? 0,
  };
}

export async function fetchCart() {
  const data = await api('/api/cart');
  return mapCart(data.cart);
}

export async function addCartItem({ productId, quantity = 1, color = 'Default' }) {
  const data = await api('/api/cart/items', {
    method: 'POST',
    body: { productId, quantity, color },
  });
  return mapCart(data.cart);
}

export async function updateCartItem(itemId, quantity) {
  const data = await api(`/api/cart/items/${itemId}`, {
    method: 'PATCH',
    body: { quantity },
  });
  return mapCart(data.cart);
}

export async function removeCartItem(itemId) {
  const data = await api(`/api/cart/items/${itemId}`, {
    method: 'DELETE',
  });
  return mapCart(data.cart);
}

export async function clearServerCart() {
  const data = await api('/api/cart', {
    method: 'DELETE',
  });
  return mapCart(data.cart);
}
