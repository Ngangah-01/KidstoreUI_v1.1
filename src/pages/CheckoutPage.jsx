import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  LockKeyhole,
  MapPin,
  PackageCheck,
  Smartphone,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { fetchCheckoutQuote, placeOrder } from '../lib/ordersApi';
import { formatProductPrice } from '../lib/productsApi';
import { estimateDeliveryFee } from '../lib/orderStatus';
import { createAddress, fetchAddresses } from '../lib/addressesApi';

function makeIdempotencyKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `order-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    items,
    subtotal,
    isEmpty,
    loading: cartLoading,
    ready: cartReady,
    error: cartError,
    refreshCart,
  } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMessage, setPromoMessage] = useState('');
  const [quoteFallback, setQuoteFallback] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [savedAddressCount, setSavedAddressCount] = useState(0);
  const [addressesLoaded, setAddressesLoaded] = useState(false);
  const idempotencyKey = useRef(makeIdempotencyKey());
  const [form, setForm] = useState({
    fullName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
    phone: user?.phone || '',
    email: user?.email || '',
    county: '',
    city: '',
    street: '',
    apartment: '',
    notes: '',
  });

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setSelectedAddressId(null);
  };

  useEffect(() => {
    let cancelled = false;
    fetchAddresses()
      .then((addresses) => {
        if (cancelled) return;
        setSavedAddressCount(addresses.length);
        const defaultAddress = addresses.find((address) => address.isDefault) || addresses[0];
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
          setForm((current) => ({
            ...current,
            fullName: defaultAddress.fullName || defaultAddress.name || current.fullName,
            phone: defaultAddress.phone || current.phone,
            county: defaultAddress.county || '',
            city: defaultAddress.city || '',
            street: defaultAddress.street || defaultAddress.streetAddress || '',
            apartment: '',
            notes: defaultAddress.notes || '',
          }));
        }
      })
      .catch(() => {
        // Checkout still works if a stale backend has not loaded the address API yet.
      })
      .finally(() => {
        if (!cancelled) setAddressesLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const localQuote = (discount = 0) => {
    const shippingCost = estimateDeliveryFee(subtotal - discount);
    return {
      subtotal,
      discount,
      shippingCost,
      total: subtotal - discount + shippingCost,
      promoApplied: discount > 0,
      promoCode: null,
    };
  };

  useEffect(() => {
    if (!cartReady || isEmpty) return;
    let cancelled = false;
    setQuoting(true);
    fetchCheckoutQuote()
      .then((data) => {
        if (cancelled) return;
        setQuote(data);
        setQuoteFallback(false);
      })
      .catch(() => {
        // Delivery is always recalculated server-side when the order is placed,
        // so an unreachable quote must not block checkout.
        if (cancelled) return;
        setQuote(localQuote());
        setQuoteFallback(true);
      })
      .finally(() => {
        if (!cancelled) setQuoting(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartReady, isEmpty, subtotal]);

  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    setQuoting(true);
    setPromoMessage('');
    setError('');
    try {
      const nextQuote = await fetchCheckoutQuote(code);
      setQuote(nextQuote);
      setQuoteFallback(false);
      if (nextQuote.promoApplied) {
        setAppliedPromo(nextQuote.promoCode);
        setPromoInput(nextQuote.promoCode);
        setPromoMessage(`${nextQuote.promoCode} applied — you saved ${formatProductPrice(nextQuote.discount)}.`);
      } else {
        setAppliedPromo('');
        setPromoMessage(code ? 'That promo code is not valid for this order.' : 'Enter a promo code first.');
      }
    } catch {
      // Keep the code for the server to validate when the order is submitted.
      setAppliedPromo(code);
      setQuote(localQuote());
      setQuoteFallback(true);
      setPromoMessage('Promo codes are confirmed when your order is placed.');
    } finally {
      setQuoting(false);
    }
  };

  const submitOrder = async () => {
    const required = ['fullName', 'phone', 'email', 'county', 'city', 'street'];
    if (!required.every((field) => form[field].trim())) {
      setError('Complete all required delivery details before placing your order.');
      document.getElementById('delivery-details')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      let checkoutAddressId = selectedAddressId;
      if (!checkoutAddressId && addressesLoaded) {
        try {
          const savedAddress = await createAddress({
            label: savedAddressCount === 0 ? 'Home' : 'Checkout',
            fullName: form.fullName,
            phone: form.phone,
            county: form.county,
            city: form.city,
            streetAddress: [form.street, form.apartment].filter(Boolean).join(', '),
            notes: form.notes,
            isDefault: savedAddressCount === 0,
          });
          checkoutAddressId = savedAddress.id;
        } catch {
          // The order endpoint remains backward-compatible with an inline address.
        }
      }

      const order = await placeOrder({
        addressId: checkoutAddressId,
        address: {
          fullName: form.fullName,
          phone: form.phone,
          county: form.county,
          city: form.city,
          street: form.street,
          apartment: form.apartment,
          notes: form.notes,
        },
        contactEmail: form.email,
        shippingMethod: 'standard',
        paymentMethod: 'cod',
        promoCode: appliedPromo,
        idempotencyKey: idempotencyKey.current,
        notes: form.notes,
      });
      await refreshCart();
      navigate(`/order-confirmation/${order.orderNumber}`, {
        replace: true,
        state: { order },
      });
    } catch (err) {
      setError(err.message || 'Unable to place your order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading || !cartReady) {
    return (
      <div className="flex min-h-96 items-center justify-center text-indigo-500">
        <Loader2 className="size-9 animate-spin" />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
        <PackageCheck className="mx-auto size-12 text-indigo-400" />
        <h1 className="mt-4 text-xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-500">Add an item before starting checkout.</p>
        {cartError && <p className="mt-3 text-sm text-rose-600">{cartError}</p>}
        <Link
          to="/categories"
          className="mt-5 inline-flex rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-bold text-white"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const displayedQuote = quote || localQuote();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-indigo-600"
        >
          <ArrowLeft className="size-4" />
          Continue shopping
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-gray-950 sm:text-3xl">Complete your order</h1>
            <p className="mt-1 text-sm text-gray-500">
              Seamless checkout. Secure payment.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            <LockKeyhole className="size-4" />
            Secure checkout
          </span>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <main className="space-y-5">
          <section
            id="delivery-details"
            className="rounded-3xl bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-indigo-50 p-2 text-indigo-500">
                <MapPin className="size-5" />
              </span>
              <div>
                <h2 className="font-bold text-gray-950">Delivery details</h2>
                <p className="text-xs text-gray-500">
                  {selectedAddressId ? 'Your default address has been filled in.' : 'Tell us exactly where to bring your order.'}
                </p>
              </div>
              <span className="ml-auto hidden items-center gap-1 text-xs font-semibold text-gray-400 sm:flex">
                <BadgeCheck className="size-4 text-emerald-500" />
                Final checkout page
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ['fullName', 'Full name', 'Jane Doe'],
                ['phone', 'Phone number', '0712 345 678'],
                ['email', 'Contact email', 'jane@example.com'],
                ['county', 'County', 'Nairobi'],
                ['city', 'City / town', 'Westlands'],
                ['street', 'Street address', 'Road, building or estate'],
              ].map(([field, label, placeholder]) => (
                <label
                  key={field}
                  className={
                    field === 'street'
                      ? 'text-xs font-bold text-gray-600 sm:col-span-2'
                      : 'text-xs font-bold text-gray-600'
                  }
                >
                  {label} <span className="text-rose-500">*</span>
                  <input
                    value={form[field]}
                    onChange={setField(field)}
                    placeholder={placeholder}
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-indigo-500"
                  />
                </label>
              ))}
              <label className="text-xs font-bold text-gray-600 sm:col-span-2">
                Apartment, floor or landmark
                <input
                  value={form.apartment}
                  onChange={setField('apartment')}
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-indigo-500"
                />
              </label>
              <label className="text-xs font-bold text-gray-600 sm:col-span-2">
                Delivery notes
                <textarea
                  value={form.notes}
                  onChange={setField('notes')}
                  rows={3}
                  className="mt-1.5 w-full resize-none rounded-xl border border-gray-200 px-3 py-3 text-sm font-normal outline-none focus:border-indigo-500"
                />
              </label>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-indigo-50 p-2 text-indigo-500">
                <Banknote className="size-5" />
              </span>
              <div>
                <h2 className="font-bold text-gray-950">Payment method</h2>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <label className="relative flex cursor-pointer flex-col rounded-2xl border-2 border-indigo-500 bg-indigo-50/60 p-4">
                <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-indigo-500 text-white">
                  <Check className="size-3.5" />
                </span>
                <input type="radio" checked readOnly className="sr-only" />
                <Banknote className="size-6 text-indigo-600" />
                <span className="mt-3 text-sm font-bold text-gray-900">Cash on delivery</span>
                {/* <span className="mt-1 text-xs text-gray-500">Pay when your order arrives</span> */}
              </label>

              <div
                aria-disabled="true"
                className="flex flex-col rounded-2xl border border-gray-200 bg-gray-50 p-4 opacity-65"
              >
                <Smartphone className="size-6 text-emerald-600" />
                <span className="mt-3 text-sm font-bold text-gray-700">M-Pesa</span>
                <span className="mt-1 text-xs text-gray-400">Coming soon</span>
              </div>

              <div
                aria-disabled="true"
                className="flex flex-col rounded-2xl border border-gray-200 bg-gray-50 p-4 opacity-65"
              >
                <CreditCard className="size-6 text-sky-600" />
                <span className="mt-3 text-sm font-bold text-gray-700">Debit or credit card</span>
                <span className="mt-1 text-xs text-gray-400">Coming soon</span>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-amber-500" />
                <h3 className="text-sm font-bold text-gray-900">Have a promo code?</h3>
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={promoInput}
                  onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      applyPromo();
                    }
                  }}
                  placeholder="Enter code"
                  className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-3 text-sm font-semibold uppercase outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={applyPromo}
                  disabled={quoting}
                  className="rounded-xl bg-gray-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  {quoting ? <Loader2 className="size-4 animate-spin" /> : 'Apply'}
                </button>
              </div>
              {promoMessage && (
                <p
                  className={`mt-2 text-xs font-semibold ${
                    quote?.promoApplied ? 'text-emerald-600' : 'text-rose-500'
                  }`}
                >
                  {promoMessage}
                </p>
              )}
            </div>
          </section>

          {(error || cartError) && (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              {error || cartError}
            </p>
          )}

          <button
            type="button"
            onClick={submitOrder}
            disabled={submitting || quoting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-6 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? <Loader2 className="size-5 animate-spin" /> : <LockKeyhole className="size-5" />}
            Place order · {formatProductPrice(displayedQuote.total)}
          </button>
        </main>

        <aside className="rounded-3xl bg-white p-5 shadow-sm lg:sticky lg:top-4">
          <h2 className="font-bold text-gray-950">Order summary</h2>
          <p className="mt-1 text-xs text-gray-500">
            {items.reduce((sum, item) => sum + item.quantity, 0)} items
          </p>

          <div className="mt-5 max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt=""
                  className="size-14 rounded-xl bg-gray-50 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-gray-900">{item.name}</p>
                  <p className="text-[11px] text-gray-500">Qty {item.quantity}</p>
                </div>
                <p className="text-xs font-bold">{formatProductPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="my-5 space-y-3 border-y border-gray-100 py-5 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <strong>{formatProductPrice(displayedQuote.subtotal)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Promo discount</span>
              <strong className="text-emerald-600">
                − {formatProductPrice(displayedQuote.discount)}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivery</span>
              <strong>{quoting ? 'Calculating…' : formatProductPrice(displayedQuote.shippingCost)}</strong>
            </div>
            {quoteFallback && (
              <p className="text-xs text-gray-400">
                Estimated delivery fee. The final amount is confirmed when your order is placed.
              </p>
            )}
          </div>

          <div className="flex items-end justify-between">
            <span className="font-bold">Total</span>
            <strong className="text-xl">{formatProductPrice(displayedQuote.total)}</strong>
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-gray-400">
            <LockKeyhole className="size-4 text-emerald-500" />
            Your delivery details are transmitted securely.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default CheckoutPage;
