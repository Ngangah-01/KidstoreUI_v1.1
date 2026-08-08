import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, PackageCheck } from 'lucide-react';
import { fetchAdminOrders, updateAdminOrderStatus } from '../../lib/adminApi';
import { formatProductPrice } from '../../lib/productsApi';
import OrderDetailModal from '../../components/admin/OrderDetailModal';
import {
  EmptyState,
  ErrorBanner,
  FilterSelect,
  IconButton,
  LoadingState,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  PageHeader,
  Pagination,
  SearchInput,
  StatusBadge,
  formatDate,
  humanize,
} from '../../components/admin/ui';

const PAGE_SIZE = 15;

const TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];

const PAYMENT_OPTIONS = [
  { value: '', label: 'All payments' },
  ...PAYMENT_STATUSES.map((status) => ({ value: status, label: humanize(status) })),
];

function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [statusCounts, setStatusCounts] = useState({});
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const openOrderId = searchParams.get('order');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOrders({
        page,
        limit: PAGE_SIZE,
        search,
        status,
        paymentStatus,
      });
      setOrders(data.orders || []);
      setMeta(data.pagination || null);
      setStatusCounts(data.statusCounts || {});
    } catch (err) {
      setError(err.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus]);

  useEffect(() => {
    const timer = setTimeout(loadOrders, 250);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const openOrder = (orderId) => {
    const next = new URLSearchParams(searchParams);
    next.set('order', String(orderId));
    setSearchParams(next, { replace: true });
  };

  const closeOrder = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('order');
    setSearchParams(next, { replace: true });
  };

  const handleStatus = async (orderId, nextStatus) => {
    setBusyId(orderId);
    setError('');
    try {
      await updateAdminOrderStatus(orderId, { status: nextStatus });
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Unable to update order.');
    } finally {
      setBusyId(null);
    }
  };

  const totalOnPage = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fulfillment"
        title="Orders"
        description="Open any order to see items, delivery details, and move it through fulfillment."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const count = tab.value ? statusCounts[tab.value] : meta?.total;
          const isActive = status === tab.value;
          return (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-indigo-500 text-white'
                  : 'border border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? 'bg-white/20' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {count ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Order number, customer name, or email..."
        />
        <FilterSelect
          label="Payment"
          value={paymentStatus}
          onChange={(value) => {
            setPaymentStatus(value);
            setPage(1);
          }}
          options={PAYMENT_OPTIONS}
        />
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <LoadingState label="Loading orders" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Delivery</th>
                  <th className="px-4 py-3">Move to</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.id} className="text-sm text-gray-600 hover:bg-gray-50/60">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => openOrder(order.id)}
                        className="text-left font-bold text-gray-900 hover:text-indigo-600"
                      >
                        {order.orderNumber}
                      </button>
                      <p className="text-xs text-gray-400">{formatDate(order.placedAt, true)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">{order.customer}</p>
                      <p className="text-xs text-gray-400">{order.email}</p>
                    </td>
                    <td className="px-4 py-3">{order.itemCount}</td>
                    <td className="px-4 py-3 font-bold text-gray-800">
                      {formatProductPrice(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={order.paymentStatus} />
                      <p className="mt-1 text-[10px] uppercase text-gray-400">
                        {order.paymentMethod}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={order.status} />
                      <p className="mt-1 text-[10px] capitalize text-gray-400">
                        {humanize(order.deliveryStatus)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        disabled={busyId === order.id}
                        onChange={(event) => handleStatus(order.id, event.target.value)}
                        className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold capitalize outline-none focus:border-indigo-400 disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((value) => (
                          <option key={value} value={value}>
                            {humanize(value)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end">
                        <IconButton label="View order" onClick={() => openOrder(order.id)}>
                          <Eye />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {orders.length === 0 ? (
            <EmptyState
              icon={PackageCheck}
              title="No orders match these filters"
              description="Try a different status tab or clear the search."
            />
          ) : (
            <div className="flex items-center justify-between gap-3 border-t border-gray-100 px-5 py-2 text-xs text-gray-400">
              <span>
                Page value:{' '}
                <span className="font-semibold text-gray-600">
                  {formatProductPrice(totalOnPage)}
                </span>
              </span>
            </div>
          )}

          <Pagination pagination={meta} onPageChange={setPage} />
        </div>
      )}

      {openOrderId && (
        <OrderDetailModal orderId={openOrderId} onClose={closeOrder} onUpdated={loadOrders} />
      )}
    </div>
  );
}

export default AdminOrdersPage;
