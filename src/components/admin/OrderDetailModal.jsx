import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
  StickyNote,
  Truck,
  User,
} from 'lucide-react';
import { fetchAdminOrder, updateAdminOrderStatus } from '../../lib/adminApi';
import { formatProductPrice } from '../../lib/productsApi';
import {
  DELIVERY_STATUSES,
  DetailRow,
  ErrorBanner,
  Modal,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  StatusBadge,
  formatDate,
  humanize,
} from './ui';

// Next logical step in the fulfillment workflow, offered as a one-click action
const NEXT_STEP = {
  pending: 'confirmed',
  confirmed: 'supplier_notified',
  supplier_notified: 'supplier_accepted',
  supplier_accepted: 'packed',
  packed: 'shipped',
  shipped: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

function OrderDetailModal({ orderId, onClose, onUpdated }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminOrder(orderId);
      setOrder(data.order);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load this order.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const applyUpdate = async (updates) => {
    setSaving(true);
    setError('');
    try {
      const data = await updateAdminOrderStatus(orderId, updates);
      setOrder((current) => ({ ...current, ...data.order }));
      onUpdated?.();
    } catch (err) {
      setError(err.message || 'Unable to update this order.');
    } finally {
      setSaving(false);
    }
  };

  const nextStep = order ? NEXT_STEP[order.status] : null;

  return (
    <Modal
      size="xl"
      eyebrow="Order"
      title={order?.orderNumber || 'Loading…'}
      subtitle={order ? `Placed ${formatDate(order.placedAt, true)}` : undefined}
      onClose={onClose}
      footer={
        order && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-400">Total</span>
              <span className="text-lg font-bold text-gray-900">
                {formatProductPrice(order.total)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {order.paymentStatus !== 'paid' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => applyUpdate({ paymentStatus: 'paid' })}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                >
                  <CheckCircle2 className="size-4" />
                  Mark as paid
                </button>
              )}
              {nextStep && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => applyUpdate({ status: nextStep })}
                  className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-semibold capitalize text-white hover:bg-indigo-600 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Truck className="size-4" />
                  )}
                  Move to {humanize(nextStep)}
                </button>
              )}
            </div>
          </div>
        )
      }
    >
      {loading ? (
        <div className="flex min-h-48 items-center justify-center text-indigo-500">
          <Loader2 className="size-7 animate-spin" />
        </div>
      ) : (
        <div className="space-y-5">
          {error && <ErrorBanner message={error} />}

          {order && (
            <>
              <div className="flex flex-wrap gap-2">
                <StatusBadge value={order.status} />
                <StatusBadge value={order.paymentStatus} />
                <StatusBadge value={order.deliveryStatus} />
                <StatusBadge value={order.paymentMethod?.toUpperCase()} tone="gray" />
                <StatusBadge value={`${order.shippingMethod} shipping`} tone="gray" />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <StatusControl
                  label="Order status"
                  value={order.status}
                  options={ORDER_STATUSES}
                  disabled={saving}
                  onChange={(value) => applyUpdate({ status: value })}
                />
                <StatusControl
                  label="Payment status"
                  value={order.paymentStatus}
                  options={PAYMENT_STATUSES}
                  disabled={saving}
                  onChange={(value) => applyUpdate({ paymentStatus: value })}
                />
                <StatusControl
                  label="Delivery status"
                  value={order.deliveryStatus}
                  options={DELIVERY_STATUSES}
                  disabled={saving}
                  onChange={(value) => applyUpdate({ deliveryStatus: value })}
                />
              </div>

              <Card icon={Package} title={`Items (${order.items.length})`}>
                <div className="divide-y divide-gray-100">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 py-3">
                      <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        {item.img && (
                          <img src={item.img} alt="" className="size-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-400">
                          {item.quantity} × {formatProductPrice(item.price)}
                          {item.color && item.color !== 'Default' ? ` · ${item.color}` : ''}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-gray-800">
                        {formatProductPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-2 border-t border-gray-100 pt-2">
                  <DetailRow label="Subtotal" value={formatProductPrice(order.subtotal)} />
                  {order.discount > 0 && (
                    <DetailRow label="Discount" value={`− ${formatProductPrice(order.discount)}`} />
                  )}
                  <DetailRow
                    label="Shipping"
                    value={
                      order.shippingCost === 0 ? 'Free' : formatProductPrice(order.shippingCost)
                    }
                  />
                  <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                    <span className="text-sm font-bold text-gray-900">Total</span>
                    <span className="text-sm font-bold text-gray-900">
                      {formatProductPrice(order.total)}
                    </span>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2">
                <Card icon={User} title="Customer">
                  <DetailRow label="Name" value={order.customer?.name} />
                  <DetailRow label="Account email" value={order.customer?.email} />
                  <DetailRow label="Contact email" value={order.email} />
                  <DetailRow label="Phone" value={order.customer?.phone} />
                  <DetailRow label="Total orders" value={order.customer?.orderCount} />
                  <DetailRow label="Customer since" value={formatDate(order.customer?.since)} />
                </Card>

                <Card icon={MapPin} title="Delivery address">
                  <DetailRow label="Recipient" value={order.address?.fullName} />
                  <DetailRow label="Phone" value={order.address?.phone} />
                  <DetailRow label="Street" value={order.address?.street} />
                  <DetailRow label="City" value={order.address?.city} />
                  <DetailRow label="County" value={order.address?.county} />
                  <DetailRow label="Last updated" value={formatDate(order.updatedAt, true)} />
                </Card>
              </div>

              {(order.notes || order.address?.notes) && (
                <Card icon={StickyNote} title="Notes">
                  <p className="py-1 text-sm text-gray-600">
                    {order.notes || order.address?.notes}
                  </p>
                </Card>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
}

function StatusControl({ label, value, options, onChange, disabled }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </span>
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold capitalize text-gray-700 outline-none focus:border-indigo-400 disabled:opacity-50"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {humanize(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Card({ icon: Icon, title, children }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
      <div className="mb-2 flex items-center gap-2">
        <Icon className="size-4 text-indigo-500" />
        <h3 className="text-sm font-bold text-gray-800">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export default OrderDetailModal;
