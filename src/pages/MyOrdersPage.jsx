import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, Package, ShoppingBag, Truck, XCircle } from 'lucide-react';
import { fetchMyOrders } from '../lib/ordersApi';
import { formatProductPrice } from '../lib/productsApi';
import { friendlyOrderStatus, orderStatusGroup } from '../lib/orderStatus';

const tabs = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const groupStyles = {
  Processing: { icon: Package, className: 'bg-amber-50 text-amber-600' },
  Shipped: { icon: Truck, className: 'bg-sky-50 text-sky-600' },
  Delivered: { icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-600' },
  Cancelled: { icon: XCircle, className: 'bg-rose-50 text-rose-600' },
};

function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchMyOrders()
      .then((data) => { if (!cancelled) setOrders(data); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Unable to load your orders.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const visibleOrders = useMemo(
    () => activeTab === 'All' ? orders : orders.filter((order) => orderStatusGroup(order.status) === activeTab),
    [activeTab, orders]
  );

  const counts = useMemo(() => Object.fromEntries(tabs.map((tab) => [
    tab,
    tab === 'All' ? orders.length : orders.filter((order) => orderStatusGroup(order.status) === tab).length,
  ])), [orders]);

  if (loading) {
    return <div className="flex min-h-80 items-center justify-center text-indigo-500"><Loader2 className="size-8 animate-spin" /></div>;
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black text-gray-950">My Orders</h1>
        <p className="mt-1 text-sm text-gray-500">View your purchases and follow delivery progress.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${
              activeTab === tab ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-200 bg-white text-gray-600'
            }`}
          >
            {tab} {counts[tab] ? `(${counts[tab]})` : ''}
          </button>
        ))}
      </div>

      {error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-600">{error}</p>
      ) : visibleOrders.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
          <ShoppingBag className="mx-auto size-12 text-indigo-300" />
          <h2 className="mt-4 font-bold text-gray-900">{activeTab === 'All' ? 'No orders yet' : `No ${activeTab.toLowerCase()} orders`}</h2>
          <p className="mt-1 text-sm text-gray-500">{activeTab === 'All' ? 'Your orders will appear here after checkout.' : 'Choose another filter to see more orders.'}</p>
          {activeTab === 'All' && <Link to="/categories" className="mt-5 inline-flex rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-bold text-white">Start shopping</Link>}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => {
            const group = orderStatusGroup(order.status);
            const style = groupStyles[group];
            const Icon = style.icon;
            return (
              <article key={order.id} className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex shrink-0 -space-x-3">
                    {order.items.slice(0, 3).map((item, index) => (
                      <img key={item.id} src={item.img} alt={item.name} className="size-14 rounded-full border-2 border-white bg-gray-50 object-cover" style={{ zIndex: 3 - index }} />
                    ))}
                    {order.items.length > 3 && <span className="flex size-14 items-center justify-center rounded-full border-2 border-white bg-gray-100 text-xs font-bold text-gray-500">+{order.items.length - 3}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-black text-gray-950">{order.orderNumber}</h2>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${style.className}`}><Icon className="size-3.5" />{friendlyOrderStatus(order.status)}</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Placed {new Date(order.placedAt).toLocaleDateString('en-KE', { dateStyle: 'medium' })} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                    <p className="mt-1 text-sm font-black text-gray-900">{formatProductPrice(order.total)}</p>
                  </div>
                  <Link to={`/orders/${order.orderNumber}`} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white">
                    <Truck className="size-4" /> {group === 'Delivered' || group === 'Cancelled' ? 'View details' : group === 'Processing' ? 'View details' : 'Track order'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyOrdersPage;
