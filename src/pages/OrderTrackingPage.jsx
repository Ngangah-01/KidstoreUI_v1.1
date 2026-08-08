import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Circle, Loader2, MapPin, Package, Truck, XCircle } from 'lucide-react';
import { cancelOrder, fetchOrder } from '../lib/ordersApi';
import { formatProductPrice } from '../lib/productsApi';
import { friendlyOrderStatus, ORDER_STEPS, orderProgressIndex } from '../lib/orderStatus';

function OrderTrackingPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const handleCancel = async () => {
    const reason = cancelReason.trim();
    if (reason.length < 5) {
      setCancelError('Please provide a little more detail about why you are cancelling.');
      return;
    }
    setCancelling(true);
    setCancelError('');
    try {
      const updated = await cancelOrder(orderNumber, reason);
      setOrder(updated);
      setShowCancel(false);
      setCancelReason('');
    } catch (err) {
      setCancelError(err.message || 'Unable to cancel this order.');
    } finally {
      setCancelling(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchOrder(orderNumber)
      .then((data) => { if (!cancelled) setOrder(data); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Unable to load this order.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [orderNumber]);

  if (loading) {
    return <div className="flex min-h-96 items-center justify-center text-indigo-500"><Loader2 className="size-9 animate-spin" /></div>;
  }

  if (error || !order) {
    return <div className="rounded-3xl bg-white p-10 text-center"><p className="font-bold text-rose-600">{error || 'Order not found'}</p><Link to="/orders" className="mt-4 inline-flex text-sm font-bold text-indigo-600">Back to My Orders</Link></div>;
  }

  const stopped = ['cancelled', 'returned'].includes(order.status);
  const canCancel = ['pending', 'confirmed', 'supplier_notified', 'supplier_accepted', 'packed'].includes(order.status);
  const progress = orderProgressIndex(order.status);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <div>
        <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-indigo-600"><ArrowLeft className="size-4" /> My Orders</Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div><h1 className="text-2xl font-black text-gray-950">Track order</h1><p className="mt-1 text-sm text-gray-500">{order.orderNumber} · Placed {new Date(order.placedAt).toLocaleDateString('en-KE', { dateStyle: 'medium' })}</p></div>
          <div className="flex items-center gap-2">
            {canCancel && (
              <button
                type="button"
                onClick={() => setShowCancel(true)}
                className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
              >
                Cancel order
              </button>
            )}
            <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${stopped ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>{friendlyOrderStatus(order.status)}</span>
          </div>
        </div>
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
        {stopped ? (
          <div className="flex items-start gap-4 rounded-2xl bg-rose-50 p-5 text-rose-700">
            <XCircle className="size-7 shrink-0" />
            <div><h2 className="font-bold">Order {friendlyOrderStatus(order.status).toLowerCase()}</h2><p className="mt-1 text-sm">This order will not continue through delivery. Contact support if you need assistance.</p>{order.cancellationReason && <p className="mt-2 text-xs"><strong>Reason:</strong> {order.cancellationReason}</p>}</div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3"><Truck className="size-6 text-indigo-500" /><div><h2 className="font-bold text-gray-950">Delivery progress</h2><p className="text-xs text-gray-500">Updates appear here as your order moves.</p></div></div>
            <div className="mt-7">
              {ORDER_STEPS.map((item, index) => {
                const complete = index <= progress;
                const current = index === progress;
                return (
                  <div key={item.key} className="relative flex gap-4 pb-8 last:pb-0">
                    {index < ORDER_STEPS.length - 1 && <span className={`absolute left-[15px] top-8 h-[calc(100%-1rem)] w-0.5 ${index < progress ? 'bg-indigo-500' : 'bg-gray-100'}`} />}
                    <span className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${complete ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-300'}`}>
                      {complete ? <Check className="size-4" /> : <Circle className="size-3" />}
                    </span>
                    <div><p className={`font-bold ${complete ? 'text-gray-950' : 'text-gray-400'}`}>{item.label}{current && <span className="ml-2 text-xs text-indigo-500">Current</span>}</p><p className="mt-1 text-sm text-gray-500">{item.description}</p>{current && <p className="mt-1 text-xs text-gray-400">Updated {new Date(order.updatedAt).toLocaleString('en-KE')}</p>}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><Package className="size-5 text-indigo-500" /><h2 className="font-bold text-gray-950">Items</h2></div>
          <div className="mt-4 space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img src={item.img} alt="" className="size-16 rounded-xl bg-gray-50 object-cover" />
                <div className="min-w-0 flex-1"><Link to={item.productId ? `/products/${item.productId}` : '#'} className="line-clamp-2 text-sm font-bold text-gray-900 hover:text-indigo-600">{item.name}</Link><p className="text-xs text-gray-500">Qty {item.quantity}</p></div>
                <p className="text-sm font-bold">{formatProductPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm">
            <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatProductPrice(order.subtotal)}</span></div>
            <div className="flex justify-between text-gray-500"><span>Delivery</span><span>{formatProductPrice(order.shippingCost || 0)}</span></div>
            <div className="flex justify-between text-base font-black text-gray-950"><span>Total</span><span>{formatProductPrice(order.total)}</span></div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><MapPin className="size-5 text-indigo-500" /><h2 className="font-bold text-gray-950">Delivery details</h2></div>
          <div className="mt-4 text-sm leading-6 text-gray-600"><p className="font-bold text-gray-900">{order.address.fullName}</p><p>{order.address.street}</p><p>{order.address.city}, {order.address.county}</p><p className="mt-2">{order.address.phone}</p><p>{order.email}</p></div>
          <div className="mt-5 rounded-2xl bg-gray-50 p-4 text-sm"><p className="text-xs font-bold uppercase text-gray-400">Payment</p><p className="mt-1 font-bold text-gray-900">Cash on delivery</p><p className="text-gray-500 capitalize">{order.paymentStatus}</p></div>
        </section>
      </div>

      {showCancel && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="cancel-order-title">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="rounded-full bg-rose-50 p-2 text-rose-500"><XCircle className="size-5" /></span>
              <div>
                <h2 id="cancel-order-title" className="font-bold text-gray-950">Cancel {order.orderNumber}?</h2>
                <p className="mt-1 text-sm text-gray-500">Tell us why so we can improve. Once cancelled, this order cannot resume.</p>
              </div>
            </div>
            <label className="mt-5 block text-xs font-bold text-gray-600">
              Reason for cancellation <span className="text-rose-500">*</span>
              <textarea
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                rows={4}
                minLength={5}
                maxLength={500}
                placeholder="For example: I ordered the wrong item"
                className="mt-1.5 w-full resize-none rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-rose-400"
              />
            </label>
            {cancelError && <p className="mt-2 text-xs font-semibold text-rose-600">{cancelError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => { setShowCancel(false); setCancelError(''); }} disabled={cancelling} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-600">Keep order</button>
              <button type="button" onClick={handleCancel} disabled={cancelling || cancelReason.trim().length < 5} className="flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                {cancelling && <Loader2 className="size-4 animate-spin" />}
                Confirm cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderTrackingPage;
