import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  CircleDollarSign,
  Clock,
  PackageCheck,
  Plus,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { fetchAdminOverview } from '../../lib/adminApi';
import { formatProductPrice } from '../../lib/productsApi';
import {
  DetailRow,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
  formatDate,
  humanize,
} from '../../components/admin/ui';

const PIPELINE_TONES = {
  pending: 'bg-amber-400',
  confirmed: 'bg-sky-400',
  supplier_notified: 'bg-sky-500',
  supplier_accepted: 'bg-indigo-400',
  packed: 'bg-indigo-500',
  shipped: 'bg-violet-500',
  out_for_delivery: 'bg-purple-500',
  delivered: 'bg-emerald-500',
  cancelled: 'bg-rose-400',
  returned: 'bg-rose-500',
};

function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setRefreshing(true);
    fetchAdminOverview()
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load dashboard.');
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const reload = async () => {
    setRefreshing(true);
    try {
      setData(await fetchAdminOverview());
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load dashboard.');
    } finally {
      setRefreshing(false);
    }
  };

  if (!data && !error) return <LoadingState label="Loading dashboard" />;

  const metrics = data?.metrics;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Store dashboard"
        description="Revenue, fulfillment, inventory, and customer activity at a glance."
        actions={
          <>
            <button
              type="button"
              onClick={reload}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              <Plus className="size-4" />
              Add product
            </Link>
          </>
        }
      />

      {error && <ErrorBanner message={error} />}

      {metrics && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              icon={CircleDollarSign}
              tone="emerald"
              label="Paid revenue"
              value={formatProductPrice(metrics.revenue)}
              hint={`${formatProductPrice(metrics.outstandingRevenue)} awaiting payment`}
            />
            <StatCard
              icon={TrendingUp}
              label="Average order value"
              value={formatProductPrice(metrics.averageOrderValue)}
              hint={`${metrics.paidOrders} paid orders`}
            />
            <StatCard
              icon={Clock}
              tone="amber"
              label="Orders to fulfill"
              value={metrics.openOrders.toLocaleString()}
              hint={`${metrics.pendingOrders} still pending`}
            />
            <StatCard
              icon={PackageCheck}
              label="Orders today"
              value={metrics.ordersToday.toLocaleString()}
              hint={`${formatProductPrice(metrics.salesToday)} booked today`}
            />
            <StatCard
              icon={Boxes}
              tone="sky"
              label="Products live"
              value={`${metrics.visibleProducts} / ${metrics.products}`}
              hint={`${metrics.hiddenProducts} hidden from storefront`}
            />
            <StatCard
              icon={AlertTriangle}
              tone="rose"
              label="Low stock items"
              value={metrics.lowStockProducts.toLocaleString()}
              hint={`${metrics.outOfStockProducts} out of stock`}
            />
            <StatCard
              icon={Users}
              label="Customers"
              value={metrics.users.toLocaleString()}
              hint={`${metrics.newUsers} joined this week · ${metrics.admins} admins`}
            />
            <StatCard
              icon={ShoppingCart}
              tone="amber"
              label="Active carts"
              value={metrics.activeCarts.toLocaleString()}
              hint={`${metrics.cartItems} items · ${formatProductPrice(metrics.cartValue)}`}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <SalesTrend trend={data.salesTrend} />
            <Pipeline
              ordersByStatus={data.ordersByStatus}
              paymentsByStatus={data.paymentsByStatus}
              totalOrders={metrics.orders}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <Panel
              title="Recent orders"
              description="Newest purchases across the store"
              action={<ViewAll to="/admin/orders" />}
            >
              <div className="divide-y divide-gray-100 px-5">
                {data.recentOrders.length === 0 ? (
                  <EmptyState icon={PackageCheck} title="No orders yet" />
                ) : (
                  data.recentOrders.map((order) => (
                    <Link
                      key={order.id}
                      to={`/admin/orders?order=${order.id}`}
                      className="-mx-2 flex items-center justify-between gap-4 rounded-xl px-2 py-3 hover:bg-gray-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-800">
                          {order.orderNumber}
                        </p>
                        <p className="truncate text-xs text-gray-400">
                          {order.customer} · {formatDate(order.placedAt, true)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <p className="text-sm font-bold text-gray-800">
                          {formatProductPrice(order.total)}
                        </p>
                        <StatusBadge value={order.status} />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </Panel>

            <Panel
              title="Best sellers"
              description="Ranked by units sold"
              action={<ViewAll to="/admin/products" />}
            >
              <div className="divide-y divide-gray-100 px-5">
                {data.topProducts.length === 0 ? (
                  <EmptyState icon={Boxes} title="No sales recorded yet" />
                ) : (
                  data.topProducts.map((product, index) => (
                    <div key={`${product.productId}-${index}`} className="flex items-center gap-3 py-3">
                      <span className="w-4 text-xs font-bold text-gray-300">{index + 1}</span>
                      <div className="size-10 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        {product.image && (
                          <img src={product.image} alt="" className="size-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatProductPrice(product.revenue)}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                        {product.units} sold
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Panel
              title="Low stock alerts"
              description="Restock before these sell out"
              action={<ViewAll to="/admin/products" />}
            >
              <div className="divide-y divide-gray-100 px-5">
                {data.lowStock.length === 0 ? (
                  <EmptyState icon={Boxes} title="Inventory looks healthy" />
                ) : (
                  data.lowStock.map((product) => (
                    <div key={product.id} className="flex items-center gap-3 py-3">
                      <div className="size-10 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        {product.image && (
                          <img src={product.image} alt="" className="size-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {product.name}
                        </p>
                        <StatusBadge value={product.isVisible ? 'visible' : 'hidden'} />
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                          product.stock === 0
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Panel>

            <Panel
              title="Newest customers"
              description="Recently created accounts"
              action={<ViewAll to="/admin/users" />}
            >
              <div className="divide-y divide-gray-100 px-5">
                {data.recentUsers.length === 0 ? (
                  <EmptyState icon={UserPlus} title="No customers yet" />
                ) : (
                  data.recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center gap-3 py-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-500">
                        {(user.firstName?.[0] || '?').toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="truncate text-xs text-gray-400">{user.email}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <StatusBadge value={user.role} />
                        <p className="mt-1 text-[11px] text-gray-400">
                          {formatDate(user.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

function SalesTrend({ trend }) {
  const peak = Math.max(1, ...trend.map((point) => point.value));
  const totals = trend.reduce(
    (acc, point) => ({
      orders: acc.orders + point.orders,
      value: acc.value + point.value,
    }),
    { orders: 0, value: 0 }
  );

  return (
    <Panel
      title="Sales — last 14 days"
      description={`${totals.orders} orders worth ${formatProductPrice(totals.value)}`}
    >
      <div className="px-5 py-5">
        <div className="flex h-44 items-end gap-1.5">
          {trend.map((point) => {
            const height = Math.round((point.value / peak) * 100);
            return (
              <div key={point.date} className="group flex flex-1 flex-col items-center gap-2">
                <div className="relative flex w-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-md transition-colors ${
                      point.value > 0 ? 'bg-indigo-400 group-hover:bg-indigo-500' : 'bg-gray-100'
                    }`}
                    style={{ height: `${Math.max(height, point.value > 0 ? 6 : 3)}%` }}
                  />
                  <span className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-gray-900 px-2 py-1 text-[10px] font-semibold text-white group-hover:block">
                    {formatProductPrice(point.value)} · {point.orders} orders
                  </span>
                </div>
                <span className="text-[9px] font-semibold text-gray-400">
                  {new Date(point.date).getDate()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

function Pipeline({ ordersByStatus, paymentsByStatus, totalOrders }) {
  const sorted = [...ordersByStatus].sort((a, b) => b.count - a.count);

  return (
    <Panel title="Order pipeline" description="Where every order currently sits">
      <div className="space-y-4 px-5 py-5">
        {sorted.length === 0 ? (
          <EmptyState icon={PackageCheck} title="No orders to break down yet" />
        ) : (
          <>
            <div className="space-y-2.5">
              {sorted.map((entry) => (
                <div key={entry.status}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold capitalize text-gray-600">
                      {humanize(entry.status)}
                    </span>
                    <span className="font-bold text-gray-800">{entry.count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${PIPELINE_TONES[entry.status] || 'bg-gray-400'}`}
                      style={{
                        width: `${Math.max(3, Math.round((entry.count / Math.max(1, totalOrders)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-3">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                Payments
              </p>
              {paymentsByStatus.map((entry) => (
                <DetailRow
                  key={entry.status}
                  label={humanize(entry.status)}
                  value={`${entry.count} · ${formatProductPrice(entry.value)}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

function ViewAll({ to }) {
  return (
    <Link to={to} className="shrink-0 text-xs font-semibold text-indigo-500 hover:text-indigo-600">
      View all
    </Link>
  );
}

export default AdminOverviewPage;
