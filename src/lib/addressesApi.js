import { api } from './api';

export async function fetchAddresses() {
  const data = await api('/api/addresses');
  return data.addresses || [];
}

export async function createAddress(payload) {
  const data = await api('/api/addresses', { method: 'POST', body: payload });
  return data.address;
}

export async function updateAddress(addressId, payload) {
  const data = await api(`/api/addresses/${addressId}`, { method: 'PUT', body: payload });
  return data.address;
}

export async function setDefaultAddress(addressId) {
  const data = await api(`/api/addresses/${addressId}/default`, { method: 'PATCH' });
  return data.address;
}

export async function deleteAddress(addressId) {
  return api(`/api/addresses/${addressId}`, { method: 'DELETE' });
}
