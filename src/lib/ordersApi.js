import { api } from './api';

export async function fetchCheckoutQuote(promoCode = '') {
  const data = await api('/api/orders/quote', {
    method: 'POST',
    body: { promoCode },
  });
  return data.quote;
}

export async function placeOrder(payload) {
  const data = await api('/api/orders', {
    method: 'POST',
    body: payload,
  });
  return data.order;
}

export async function fetchMyOrders() {
  const data = await api('/api/orders');
  return data.orders || [];
}

export async function fetchOrder(orderNumber, email = '') {
  const query = email ? `?email=${encodeURIComponent(email)}` : '';
  const data = await api(`/api/orders/${encodeURIComponent(orderNumber)}${query}`);
  return data.order;
}

export async function cancelOrder(orderNumber, reason) {
  const data = await api(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, {
    method: 'PATCH',
    body: { reason },
  });
  return data.order;
}
