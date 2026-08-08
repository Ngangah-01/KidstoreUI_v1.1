import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Loader2, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { formatProductPrice, getDiscountLabel } from '../lib/productsApi';

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { isSaved, toggleItem } = useWishlist();
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  

  const discount = getDiscountLabel(product);
  const saved = isSaved(product.id);
  const rating = Number(product.rating) || 0;
  const showRating = rating > 0;

  const handleAdd = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setMessage('');
    setAdding(true);
    try {
      await addItem(product, 1);
      setMessage('Added to cart');
      setTimeout(() => {
        setMessage('');
      }, 3000);
    } catch (err) {
      setMessage(err.message || 'Could not add item.');
      setTimeout(() => setMessage(''),5000);
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setMessage('');

    if (!isAuthenticated) {
      navigate(`/auth?returnTo=${encodeURIComponent(`/products/${product.id}`)}`);
      return;
    }

    setSaving(true);
    try {
      await toggleItem(product);
      setMessage(saved ? 'Removed from wishlist' : 'Saved to wishlist');
      setTimeout(() => {
        setMessage('');
      }, 3000);
    } catch (err) {
      setMessage(err.message || 'Could not update wishlist.');
      setTimeout(() => setMessage(''),5000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[1.35rem] bg-white shadow-[0_10px_30px_-22px_rgba(15,23,42,0.35)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(97,95,255,0.45)]">
      <div className="relative">
        <Link
          to={`/products/${product.id}`}
          className="block aspect-[4/5] w-full overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/80"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/10 to-transparent" />
        </Link>

        {(discount || product.badge?.label) && (
          <div className="absolute left-3 top-3 z-10 flex flex-col gap-1.5">
            {product.badge?.label ? (
              <span
                className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm ${
                  product.badge.style || 'bg-indigo-500'
                }`}
              >
                {product.badge.label}
              </span>
            ) : (
              <span className="w-fit rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm shadow-rose-200">
                {discount}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={saving}
          className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white/95 text-slate-400 shadow-md backdrop-blur-sm transition hover:scale-105 hover:text-rose-500 disabled:opacity-50"
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          {saving ? (
            <Loader2 className="size-3.5 animate-spin text-rose-500" />
          ) : (
            <Heart className={`size-3.5 transition ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3.5 sm:p-4">
        <div className="min-w-0 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-400">
            {product.category}
          </p>
          <Link
            to={`/products/${product.id}`}
            className="line-clamp-2 text-[13px] font-bold leading-snug tracking-tight text-slate-900 transition hover:text-indigo-600 sm:text-sm"
          >
            {product.name}
          </Link>
          {showRating && (
            <div className="flex items-center gap-1.5 pt-0.5">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-semibold text-slate-700">{rating.toFixed(1)}</span>
              <span className="text-[11px] text-slate-400">rated</span>
            </div>
          )}
        </div>

        <div className="mt-auto space-y-2">
          <div className="flex items-center gap-2 rounded-2xl bg-slate-50/90 p-1.5 pl-3 ring-1 ring-slate-100/80">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-base">
                {formatProductPrice(product.price)}
              </p>
              {product.oldPrice ? (
                <p className="text-[11px] font-medium text-slate-400 line-through">
                  {formatProductPrice(product.oldPrice)}
                </p>
              ) : (
                <p className="text-[11px] font-medium text-slate-400">
                  {product.inStock === false ? 'Out of stock' : 'Ready to ship'}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || product.inStock === false}
              className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 text-white shadow-[0_10px_20px_-12px_rgba(97,95,255,0.9)] transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-45"
              aria-label={`Add ${product.name} to cart`}
            >
              {adding ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <ShoppingCart className="size-4" />
                  <span className="hidden text-xs font-bold sm:inline">Add</span>
                </>
              )}
            </button>
          </div>

          {message && (
            <p className="px-1 text-[11px] font-semibold text-indigo-500">{message}</p>
          )}
          {!message && product.inStock === false && (
            <p className="px-1 text-[11px] font-semibold text-rose-500">Currently unavailable</p>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
