import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Loader2, PackageSearch, ShoppingBag } from 'lucide-react';
import { fetchOrder } from '../lib/ordersApi';
import { formatProductPrice } from '../lib/productsApi';

function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    fetchOrder(orderNumber)
      .then(setOrder)
      .catch((err) => setError(err.message || 'Unable to load your order.'));
  }, [order, orderNumber]);

  if (!order && !error) {
    return <div className="flex min-h-80 items-center justify-center text-indigo-500"><Loader2 className="size-8 animate-spin" /></div>;
  }

  if (error) {
    return <div className="rounded-3xl bg-white p-10 text-center"><p className="font-bold text-rose-600">{error}</p><Link to="/orders" className="mt-4 inline-flex text-sm font-bold text-indigo-600">Go to My Orders</Link></div>;
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
        <div className="bg-gradient-to-br from-indigo-500 to-violet-500 px-5 py-10 text-center text-white sm:px-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-white/20"><CheckCircle2 className="size-9" /></span>
          <h1 className="mt-4 text-2xl font-black sm:text-3xl">Your order has been placed</h1>
          <p className="mt-2 text-sm text-indigo-100">We’ve sent the order details to {order.email}.</p>
        </div>

        <div className="p-5 sm:p-8">
          <div className="grid gap-4 rounded-2xl bg-gray-50 p-4 text-sm sm:grid-cols-3">
            <div><p className="text-xs font-bold uppercase text-gray-400">Order number</p><p className="mt-1 font-black text-gray-900">{order.orderNumber}</p></div>
            <div><p className="text-xs font-bold uppercase text-gray-400">Payment</p><p className="mt-1 font-bold text-gray-900">Cash on delivery</p></div>
            <div><p className="text-xs font-bold uppercase text-gray-400">Total</p><p className="mt-1 font-black text-gray-900">{formatProductPrice(order.total)}</p></div>
          </div>

          <div className="mt-6">
            <h2 className="font-bold text-gray-900">What happens next?</h2>
            <div className="mt-3 space-y-3 text-sm text-gray-600">
              <p className="flex gap-3"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">1</span>We confirm and prepare your items.</p>
              <p className="flex gap-3"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">2</span>You can follow every delivery update from My Orders.</p>
              <p className="flex gap-3"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">3</span>Pay the delivery agent when your package arrives.</p>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to={`/orders/${order.orderNumber}`} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-bold text-white"><PackageSearch className="size-4" /> Track this order</Link>
            <Link to="/categories" className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-700"><ShoppingBag className="size-4" /> Continue shopping</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default OrderConfirmationPage;
