import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Loader2, TrendingDown } from 'lucide-react';
import AddToCartButton from '../components/AddToCartButton';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { PRODUCT_CATEGORIES, formatProductPrice } from '../lib/productsApi';

const filterChips = ['All', ...PRODUCT_CATEGORIES];

const sortOptions = [
  { value: 'recent', label: 'Recently Added' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

function addedLabel(addedAt) {
  if (!addedAt) return 'Saved recently';
  const days = Math.max(0, Math.floor((Date.now() - new Date(addedAt).getTime()) / 86400000));
  if (days === 0) return 'Added today';
  if (days === 1) return 'Added yesterday';
  return `Added ${days} days ago`;
}

function FilterBar({ active, onSelect, sort, onSort }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
        {filterChips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onSelect(chip)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              active === chip
                ? 'border-indigo-500 bg-indigo-500 text-white'
                : 'border-gray-200 text-gray-600 hover:border-indigo-500 hover:text-indigo-500'
            }`}
          >
            {chip}
          </button>
        ))}
      </div>
      <select
        value={sort}
        onChange={(event) => onSort(event.target.value)}
        className="shrink-0 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 outline-0 sm:ml-auto"
      >
        {sortOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function WishlistCard({ item, onRemove, busy }) {
  const product = item.product;

  return (
    <div className="relative rounded-2xl bg-white">
      {item.priceDropped && (
        <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-semibold text-white">
          <TrendingDown className="size-3" />
          Price drop
        </span>
      )}
      <button
        type="button"
        onClick={() => onRemove(item.productId)}
        disabled={busy}
        className="absolute right-3 top-3 z-10 flex size-7 items-center justify-center rounded-full bg-white shadow disabled:opacity-50"
        aria-label={`Remove ${product.name} from wishlist`}
      >
        <Heart className="size-3.5 fill-rose-500 text-rose-500" />
      </button>

      <Link
        to={`/products/${product.id}`}
        className="mb-2 block aspect-square w-full overflow-hidden rounded-xl bg-gray-50"
      >
        <img src={product.image} alt={product.name} className="size-full object-cover" />
      </Link>
      <div className="px-3 pb-3">
        <p className="mb-0.5 text-[11px] font-medium text-indigo-500">{product.category}</p>
        <Link
          to={`/products/${product.id}`}
          className="text-[13px] font-semibold leading-tight text-gray-800 hover:text-indigo-600"
        >
          {product.name}
        </Link>
        <p className="mb-1 text-[11px] text-gray-400">{addedLabel(item.addedAt)}</p>

        <div className="mt-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-900">{formatProductPrice(product.price)}</span>
            {product.oldPrice && (
              <span className="text-xs text-gray-400 line-through">
                {formatProductPrice(product.oldPrice)}
              </span>
            )}
          </div>
          <AddToCartButton product={product} size="sm" />
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl bg-white p-10 text-center">
      <Heart className="mx-auto mb-3 size-8 text-gray-300" />
      <p className="mb-1 font-bold text-gray-800">Your wishlist is empty</p>
      <p className="mb-4 text-sm text-gray-400">
        Save baby clothing, nursery picks, feeding essentials, toys, and care products for later.
      </p>
      <Link
        to="/categories"
        className="inline-flex rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
      >
        Browse products
      </Link>
    </div>
  );
}

function WishlistPage() {
  const { items, loading, error, removeItem, moveAllToCart, refreshWishlist } = useWishlist();
  const { refreshCart } = useCart();
  const [activeFilter, setActiveFilter] = useState('All');
  const [sort, setSort] = useState('recent');
  const [busyId, setBusyId] = useState(null);
  const [moving, setMoving] = useState(false);
  const [actionError, setActionError] = useState('');

  const handleRemove = async (productId) => {
    setBusyId(productId);
    setActionError('');
    try {
      await removeItem(productId);
    } catch (err) {
      setActionError(err.message || 'Unable to remove item.');
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveAll = async () => {
    setMoving(true);
    setActionError('');
    try {
      await moveAllToCart();
      await refreshCart();
    } catch (err) {
      setActionError(err.message || 'Unable to move items to cart.');
    } finally {
      setMoving(false);
    }
  };

  const visibleItems = useMemo(() => {
    let list =
      activeFilter === 'All'
        ? [...items]
        : items.filter((item) => item.product?.category === activeFilter);

    if (sort === 'recent') {
      list.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
    }
    if (sort === 'price-asc') {
      list.sort((a, b) => a.product.price - b.product.price);
    }
    if (sort === 'price-desc') {
      list.sort((a, b) => b.product.price - a.product.price);
    }

    return list;
  }, [items, activeFilter, sort]);

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center text-indigo-500">
        <Loader2 className="size-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-gray-900">Wishlist</h1>
          <p className="text-sm text-gray-400">
            {items.length} baby essentials saved for later
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleMoveAll}
            disabled={moving}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {moving && <Loader2 className="size-3.5 animate-spin" />}
            Move all to cart
          </button>
        )}
      </div>

      {(error || actionError) && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {actionError || error}{' '}
          <button type="button" onClick={refreshWishlist} className="font-bold underline">
            Retry
          </button>
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col gap-4">
          <FilterBar
            active={activeFilter}
            onSelect={setActiveFilter}
            sort={sort}
            onSort={setSort}
          />

          {visibleItems.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center">
              <p className="mb-1 font-bold text-gray-800">No saved items in {activeFilter}</p>
              <p className="text-sm text-gray-400">Try another category from your wishlist.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {visibleItems.map((item) => (
                <WishlistCard
                  key={item.id}
                  item={item}
                  onRemove={handleRemove}
                  busy={busyId === item.productId}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WishlistPage;
