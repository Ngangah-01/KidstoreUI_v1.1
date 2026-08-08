import { api } from './api';

export async function fetchWishlist() {
  const data = await api('/api/wishlist');
  return data.wishlist;
}

export async function addWishlistItem(productId) {
  const data = await api('/api/wishlist/items', {
    method: 'POST',
    body: { productId },
  });
  return data.wishlist;
}

export async function removeWishlistItem(productId) {
  const data = await api(`/api/wishlist/items/${productId}`, {
    method: 'DELETE',
  });
  return data.wishlist;
}

export async function moveWishlistToCart() {
  const data = await api('/api/wishlist/move-to-cart', {
    method: 'POST',
  });
  return data.wishlist;
}
