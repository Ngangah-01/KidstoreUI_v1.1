// Mirrors DELIVERY_FEE_BANDS in the backend orderService so the UI can show an
// estimate when the quote endpoint is unreachable. The server stays authoritative.
const DELIVERY_FEE_BANDS = [
  { below: 1000, fee: 200 },
  { below: 3000, fee: 250 },
  { below: 5000, fee: 300 },
  { below: 10000, fee: 350 },
  { below: Infinity, fee: 400 },
];

export function estimateDeliveryFee(orderValue) {
  const value = Math.max(0, Number(orderValue) || 0);
  return DELIVERY_FEE_BANDS.find((band) => value < band.below).fee;
}

export const ORDER_STEPS = [
  { key: 'confirmed', label: 'Order confirmed', description: 'We received your order.' },
  { key: 'packed', label: 'Preparing your order', description: 'Your items are being prepared for dispatch.' },
  { key: 'shipped', label: 'Order dispatched', description: 'Your package is on its way.' },
  { key: 'out_for_delivery', label: 'Out for delivery', description: 'Your delivery should arrive soon.' },
  { key: 'delivered', label: 'Delivered', description: 'Your order has been delivered.' },
];

const statusRank = {
  pending: 0,
  confirmed: 0,
  supplier_notified: 1,
  supplier_accepted: 1,
  packed: 1,
  shipped: 2,
  out_for_delivery: 3,
  delivered: 4,
};

export function orderProgressIndex(status) {
  return statusRank[status] ?? 0;
}

export function friendlyOrderStatus(status) {
  const labels = {
    pending: 'Order received',
    confirmed: 'Confirmed',
    supplier_notified: 'Preparing',
    supplier_accepted: 'Preparing',
    packed: 'Packed',
    shipped: 'Shipped',
    out_for_delivery: 'Out for delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
  };
  return labels[status] || status?.replaceAll('_', ' ') || 'Processing';
}

export function orderStatusGroup(status) {
  if (status === 'delivered') return 'Delivered';
  if (status === 'cancelled' || status === 'returned') return 'Cancelled';
  if (status === 'shipped' || status === 'out_for_delivery') return 'Shipped';
  return 'Processing';
}
