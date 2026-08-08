import { useCallback, useEffect, useState } from 'react';
import { Eye, Loader2, ShoppingCart, Trash2, Wallet } from 'lucide-react';
import { clearAdminCart, fetchAdminCart, fetchAdminCarts } from '../../lib/adminApi';
import { formatProductPrice } from '../../lib/productsApi';
import {
  EmptyState,
  ErrorBanner,
  IconButton,
  LoadingState,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  StatCard,
  StatusBadge,
  formatDate,
} from '../../components/admin/ui';

const PAGE_SIZE = 15;

function AdminCartsPage() {
  const [carts, setCarts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadCarts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCarts({ page, limit: PAGE_SIZE, search });
      setCarts(data.carts || []);
      setMeta(data.pagination || null);
    } catch (err) {
      setError(err.message || 'Unable to load carts.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(loadCarts, 250);
    return () => clearTimeout(timer);
  }, [loadCarts]);

  const viewCart = async (cartId) => {
    setDetailLoading(true);
    setError('');
    try {
      const data = await fetchAdminCart(cartId);
      setDetail(data.cart);
    } catch (err) {
      setError(err.message || 'Unable to load cart.');
    } finally {
      setDetailLoading(false);
    }
  };

  const clearCart = async (cart) => {
    if (!cart.itemCount || !window.confirm(`Clear ${cart.customer}'s cart?`)) return;
    setBusyId(cart.id);
    setError('');
    try {
      await clearAdminCart(cart.id);
      if (detail?.id === cart.id) setDetail(null);
      await loadCarts();
    } catch (err) {
      setError(err.message || 'Unable to clear cart.');
    } finally {
      setBusyId(null);
    }
  };

  const active = carts.filter((cart) => cart.itemCount > 0);
  const pageValue = carts.reduce((sum, cart) => sum + cart.subtotal, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shopping activity"
        title="Customer carts"
        description="See what shoppers are about to buy and clear abandoned or invalid carts."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          icon={ShoppingCart}
          label="Carts with items"
          value={active.length}
          hint={meta ? `${meta.total} carts total` : undefined}
        />
        <StatCard
          icon={Wallet}
          tone="emerald"
          label="Value on this page"
          value={formatProductPrice(pageValue)}
          hint="Potential revenue if checked out"
        />
        <StatCard
          icon={ShoppingCart}
          tone="amber"
          label="Items on this page"
          value={carts.reduce((sum, cart) => sum + cart.itemCount, 0)}
        />
      </div>

      <SearchInput
        value={search}
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        placeholder="Search by customer name or email..."
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <LoadingState label="Loading carts" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Subtotal</th>
                  <th className="px-4 py-3">Last updated</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {carts.map((cart) => (
                  <tr key={cart.id} className="text-sm text-gray-600 hover:bg-gray-50/60">
                    <td className="px-5 py-3">
                      <p className="font-bold text-gray-900">{cart.customer}</p>
                      <p className="text-xs text-gray-400">{cart.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        value={cart.itemCount > 0 ? 'active' : 'empty'}
                        tone={cart.itemCount > 0 ? 'green' : 'gray'}
                      />
                    </td>
                    <td className="px-4 py-3">{cart.itemCount}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      {formatProductPrice(cart.subtotal)}
                    </td>
                    <td className="px-4 py-3">{formatDate(cart.updatedAt, true)}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <IconButton
                          label="View cart"
                          disabled={!cart.itemCount}
                          onClick={() => viewCart(cart.id)}
                        >
                          <Eye />
                        </IconButton>
                        <IconButton
                          label="Clear cart"
                          danger
                          disabled={!cart.itemCount || busyId === cart.id}
                          onClick={() => clearCart(cart)}
                        >
                          <Trash2 />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {carts.length === 0 && (
            <EmptyState
              icon={ShoppingCart}
              title="No carts found"
              description="Carts appear here as soon as customers start adding products."
            />
          )}

          <Pagination pagination={meta} onPageChange={setPage} />
        </div>
      )}

      {detailLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/30">
          <Loader2 className="size-7 animate-spin text-white" />
        </div>
      )}

      {detail && <CartDetail cart={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

function CartDetail({ cart, onClose }) {
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const units = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Modal
      size="md"
      eyebrow={`Cart #${cart.id}`}
      title={cart.customer}
      subtitle={cart.email}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between font-bold text-gray-900">
          <span>Subtotal · {units} items</span>
          <span>{formatProductPrice(subtotal)}</span>
        </div>
      }
    >
      <div className="divide-y divide-gray-100">
        {cart.items.length === 0 ? (
          <EmptyState icon={ShoppingCart} title="This cart is empty" />
        ) : (
          cart.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 py-3">
              <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                {item.img && <img src={item.img} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-gray-800">{item.name}</p>
                <p className="text-xs text-gray-400">
                  {item.quantity} × {formatProductPrice(item.price)}
                  {item.color && item.color !== 'Default' ? ` · ${item.color}` : ''}
                </p>
              </div>
              <p className="shrink-0 text-sm font-bold text-gray-800">
                {formatProductPrice(item.quantity * item.price)}
              </p>
            </div>
          ))
        )}
      </div>
      <p className="mt-3 text-xs text-gray-400">
        Last updated {formatDate(cart.updatedAt, true)}
      </p>
    </Modal>
  );
}

export default AdminCartsPage;
