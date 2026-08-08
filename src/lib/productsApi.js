import { api } from './api';
export { PRODUCT_CATEGORIES } from '../data/categories';

export function formatProductPrice(amount) {
  return `Ksh ${Number(amount).toLocaleString('en-KE')}`;
}

export function getDiscountLabel(product) {
  if (!product.oldPrice || product.oldPrice <= product.price) return null;
  const pct = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
  return `-${pct}%`;
}

export async function fetchProducts(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });

  const query = search.toString();
  return api(`/api/products${query ? `?${query}` : ''}`);
}

export async function fetchProductById(productId) {
  const data = await api(`/api/products/${productId}`);
  return data.product;
}

export async function fetchProductReviews(productId) {
  return api(`/api/products/${productId}/reviews`);
}

export async function submitProductReview(productId, payload) {
  return api(`/api/products/${productId}/reviews`, {
    method: 'POST',
    body: payload,
  });
}

export async function createProduct(payload) {
  const data = await api('/api/products', {
    method: 'POST',
    body: payload,
  });
  return data.product;
}

export async function updateProduct(productId, payload) {
  const data = await api(`/api/products/${productId}`, {
    method: 'PUT',
    body: payload,
  });
  return data.product;
}

export async function createProductsBulk(products) {
  const data = await api('/api/products/bulk', {
    method: 'POST',
    body: { products },
  });
  return data.products;
}

export async function toggleProductVisibility(productId) {
  const data = await api(`/api/products/${productId}/visibility`, {
    method: 'PATCH',
  });
  return data.product;
}

export async function deleteProduct(productId) {
  return api(`/api/products/${productId}`, {
    method: 'DELETE',
  });
}
