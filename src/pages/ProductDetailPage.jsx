import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import {
  fetchProductById,
  fetchProductReviews,
  fetchProducts,
  formatProductPrice,
  getDiscountLabel,
  submitProductReview,
} from '../lib/productsApi';

function Stars({ value, size = 'size-4' }) {
  const rounded = Math.round(Number(value) || 0);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value || 0} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${star <= rounded ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
        />
      ))}
    </span>
  );
}

function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { isSaved, toggleItem } = useWishlist();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ average: 0, count: 0 });
  const [canReview, setCanReview] = useState(false);
  const [myReview, setMyReview] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [error, setError] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewBusy, setReviewBusy] = useState(false);

  const saved = isSaved(productId);

  const loadReviews = async () => {
    try {
      const data = await fetchProductReviews(productId);
      setReviews(data.reviews || []);
      const reviewSummary = data.summary || {};
      setSummary({
        average: Number(reviewSummary.average ?? 0),
        count: Number(reviewSummary.count ?? 0),
      });
      setCanReview(Boolean(data.canReview));
      setMyReview(data.myReview || null);
      if (data.myReview) {
        setReviewForm({
          rating: data.myReview.rating || 5,
          comment: data.myReview.comment || '',
        });
      }
    } catch {
      setReviews([]);
      setSummary({ average: 0, count: 0 });
      setCanReview(false);
      setMyReview(null);
    }
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setQuantity(1);
    setMessage('');

    fetchProductById(productId)
      .then(async (nextProduct) => {
        if (cancelled) return;
        setProduct(nextProduct);
        const firstImage = nextProduct.images?.[0]?.url || nextProduct.image || '';
        setSelectedImage(firstImage);

        try {
          const relatedData = await fetchProducts({
            category: nextProduct.category,
            limit: 8,
            sort: 'rating',
          });
          if (!cancelled) {
            setRelated(
              (relatedData.products || [])
                .filter((item) => String(item.id) !== String(nextProduct.id))
                .slice(0, 4)
            );
          }
        } catch {
          if (!cancelled) setRelated([]);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load this product.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, isAuthenticated]);

  const images = useMemo(() => {
    if (!product) return [];
    const available = product.images?.map((image) => image.url).filter(Boolean) || [];
    if (!available.length && product.image) available.push(product.image);
    return [...new Set(available)];
  }, [product]);

  const handleAdd = async () => {
    setAdding(true);
    setMessage('');
    try {
      await addItem(product, quantity);
      setMessage(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to cart`);
    } catch (err) {
      setMessage(err.message || 'Unable to add this item.');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    setMessage('');
    if (!isAuthenticated) {
      navigate(`/auth?returnTo=${encodeURIComponent(`/products/${productId}`)}`);
      return;
    }

    setSaving(true);
    try {
      await toggleItem(product);
      setMessage(saved ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (err) {
      setMessage(err.message || 'Unable to update wishlist.');
    } finally {
      setSaving(false);
    }
  };

  const handleReview = async (event) => {
    event.preventDefault();
    if (!canReview) return;

    setReviewBusy(true);
    setReviewMessage('');
    try {
      const comment = reviewForm.comment.trim();
      await submitProductReview(productId, {
        rating: reviewForm.rating,
        ...(comment ? { comment } : {}),
      });
      setReviewMessage(myReview ? 'Your review has been updated.' : 'Thank you. Your review has been saved.');
      await loadReviews();
    } catch (err) {
      setReviewMessage(err.message || 'Unable to save your review.');
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center text-indigo-500">
        <Loader2 className="size-9 animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="font-bold text-gray-900">{error || 'Product not found'}</p>
        <Link to="/categories" className="mt-4 inline-flex text-sm font-semibold text-indigo-500">
          Back to products
        </Link>
      </div>
    );
  }

  const discount = getDiscountLabel(product);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-gray-500 hover:text-indigo-600"
      >
        <ArrowLeft className="size-4" />
        Back
      </button>

      <section className="grid gap-6 rounded-3xl bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="min-w-0">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-50">
            {discount && (
              <span className="absolute left-4 top-4 z-10 rounded-full bg-rose-500 px-3 py-1 text-xs font-bold text-white">
                {discount}
              </span>
            )}
            <img src={selectedImage} alt={product.name} className="size-full object-cover" />
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <p className="text-sm font-semibold text-indigo-500">{product.category}</p>
          <h1 className="mt-2 text-2xl font-bold leading-tight text-gray-950 sm:text-3xl">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Stars value={summary.count ? summary.average : product.rating} />
            <span className="text-sm text-gray-500">
              {summary.count ? `${summary.average.toFixed(1)} · ${summary.count} reviews` : 'No customer reviews yet'}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <span className="text-3xl font-black text-gray-950">{formatProductPrice(product.price)}</span>
            {product.oldPrice && (
              <span className="pb-1 text-sm text-gray-400 line-through">{formatProductPrice(product.oldPrice)}</span>
            )}
          </div>

          {!product.inStock && (
            <p className="mt-4 w-fit rounded-full bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-600">
              Out of stock
            </p>
          )}

          <p className="mt-6 whitespace-pre-line text-sm leading-7 text-gray-600">{product.description}</p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="flex w-fit items-center rounded-xl border border-gray-200 p-1">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                className="rounded-lg p-2 hover:bg-gray-50"
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((current) => current + 1)}
                className="rounded-lg p-2 hover:bg-gray-50"
                aria-label="Increase quantity"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || !product.inStock}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 font-bold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {adding ? <Loader2 className="size-5 animate-spin" /> : <ShoppingCart className="size-5" />}
              Add to cart
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 font-bold text-gray-700 hover:border-rose-300 hover:text-rose-500 disabled:opacity-50"
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              {saving ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <Heart className={`size-5 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
              )}
              <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
          {message && <p className="mt-3 text-sm font-medium text-indigo-600">{message}</p>}

          {images.length > 1 && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                More photos
              </p>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((image) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-gray-50 transition ${
                      selectedImage === image
                        ? 'border-indigo-500 ring-2 ring-indigo-100'
                        : 'border-transparent hover:border-indigo-200'
                    }`}
                  >
                    <img src={image} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 grid gap-3 border-t border-gray-100 pt-6 sm:grid-cols-3">
            {[
              [Truck, 'Reliable delivery', 'Fee calculated at checkout'],
              [ShieldCheck, 'Secure checkout', 'Your details stay private'],
              [CheckCircle2, 'Quality checked', 'Carefully selected items'],
            ].map(([Icon, title, text]) => (
              <div key={title} className="flex items-start gap-2">
                <Icon className="mt-0.5 size-5 shrink-0 text-indigo-500" />
                <div>
                  <p className="text-xs font-bold text-gray-800">{title}</p>
                  <p className="text-[11px] text-gray-400">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {(summary.count > 0 || canReview) && (
        <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-950">Customer reviews</h2>
              <p className="mt-1 text-sm text-gray-500">
                Only customers with a delivered purchase can leave a review.
              </p>
            </div>
            {summary.count > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black">{summary.average.toFixed(1)}</span>
                <div>
                  <Stars value={summary.average} />
                  <p className="text-xs text-gray-400">{summary.count} reviews</p>
                </div>
              </div>
            )}
          </div>

          <div className={`mt-6 grid gap-6 ${canReview ? 'lg:grid-cols-[minmax(0,1fr)_320px]' : ''}`}>
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <div className="rounded-2xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                  No reviews yet. Be the first after your order is delivered.
                </div>
              ) : (
                reviews.map((review) => (
                  <article key={review.id} className="rounded-2xl border border-gray-100 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-gray-900">{review.userName || 'Verified customer'}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <Stars value={review.rating} size="size-3.5" />
                          <span className="text-[11px] font-semibold text-emerald-600">Verified purchase</span>
                        </div>
                      </div>
                      <time className="text-xs text-gray-400">
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-KE') : ''}
                      </time>
                    </div>
                    {review.comment && (
                      <p className="mt-3 text-sm leading-6 text-gray-600">{review.comment}</p>
                    )}
                  </article>
                ))
              )}
            </div>

            {canReview && (
              <div className="h-fit rounded-2xl bg-gray-50 p-4">
                <h3 className="font-bold text-gray-900">
                  {myReview ? 'Update your review' : 'Review this product'}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Thanks for buying this — your feedback helps other parents.
                </p>
                <form onSubmit={handleReview} className="mt-4 space-y-3">
                  <label className="block text-xs font-bold text-gray-600">
                    Rating
                    <select
                      value={reviewForm.rating}
                      onChange={(event) => setReviewForm((current) => ({ ...current, rating: Number(event.target.value) }))}
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>{rating} stars</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-bold text-gray-600">
                    Your review <span className="font-medium text-gray-400">(optional)</span>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(event) => setReviewForm((current) => ({ ...current, comment: event.target.value }))}
                      rows={4}
                      minLength={3}
                      maxLength={2000}
                      placeholder="What did you like about this product?"
                      className="mt-1 w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                  </label>
                  {reviewMessage && (
                    <p className="text-sm font-medium text-indigo-600">{reviewMessage}</p>
                  )}
                  <button
                    type="submit"
                    disabled={reviewBusy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {reviewBusy && <Loader2 className="size-4 animate-spin" />}
                    {myReview ? 'Update review' : 'Submit review'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-950">You might also like</h2>
          <p className="mt-1 text-sm text-gray-500">
            More from {product.category} that shoppers often browse next.
          </p>
        </div>
        {related.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-gray-500">
            No related products right now.{' '}
            <Link to="/categories" className="font-semibold text-indigo-600">Browse categories</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ProductDetailPage;
