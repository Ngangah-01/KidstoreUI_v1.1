import { api } from './api';

function withQuery(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return `${path}${query ? `?${query}` : ''}`;
}

export function fetchAdminOverview() {
  return api('/api/admin/overview');
}

export function fetchAdminUsers(params) {
  return api(withQuery('/api/admin/users', params));
}

export function fetchAdminUser(userId) {
  return api(`/api/admin/users/${userId}`);
}

export function updateAdminUserRole(userId, role) {
  return api(`/api/admin/users/${userId}/role`, {
    method: 'PATCH',
    body: { role },
  });
}

export function fetchAdminOrders(params) {
  return api(withQuery('/api/admin/orders', params));
}

export function fetchAdminOrder(orderId) {
  return api(`/api/admin/orders/${orderId}`);
}

export function updateAdminOrderStatus(orderId, updates) {
  return api(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: updates,
  });
}

export function fetchAdminCarts(params) {
  return api(withQuery('/api/admin/carts', params));
}

export function fetchAdminCart(cartId) {
  return api(`/api/admin/carts/${cartId}`);
}

export function clearAdminCart(cartId) {
  return api(`/api/admin/carts/${cartId}/items`, {
    method: 'DELETE',
  });
}

/** Upload product images (multipart). Returns absolute image URLs. */
export async function uploadProductImages(files) {
  const formData = new FormData();
  Array.from(files).forEach((file) => {
    formData.append('images', file);
  });

  const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  const response = await fetch(`${API_BASE}/api/admin/uploads/images`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.error || 'Unable to upload images.');
  }

  return data.urls || [];
}

