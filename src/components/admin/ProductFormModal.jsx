import { useEffect, useRef, useState } from 'react';
import {
  GripVertical,
  ImagePlus,
  Link2,
  Loader2,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  createProduct,
  fetchProductById,
  updateProduct,
} from '../../lib/productsApi';
import { uploadProductImages } from '../../lib/adminApi';

const emptyForm = {
  name: '',
  description: '',
  category: PRODUCT_CATEGORIES[0],
  price: '',
  oldPrice: '',
  stock: '0',
  rating: '0',
  badgeLabel: '',
  badgeStyle: 'bg-rose-500 text-white',
  isVisible: true,
};

function toForm(product) {
  if (!product) return emptyForm;
  return {
    name: product.name || '',
    description: product.description || '',
    category: product.category || PRODUCT_CATEGORIES[0],
    price: String(product.price ?? ''),
    oldPrice: product.oldPrice ? String(product.oldPrice) : '',
    stock: String(product.stock ?? 0),
    rating: String(product.rating ?? 0),
    badgeLabel: product.badge?.label || '',
    badgeStyle: product.badge?.style || 'bg-rose-500 text-white',
    isVisible: product.isVisible !== false,
  };
}

function extractImageUrls(product) {
  if (!product) return [];
  if (Array.isArray(product.images) && product.images.length) {
    return product.images
      .map((image) => (typeof image === 'string' ? image : image?.url))
      .filter(Boolean);
  }
  return product.image ? [product.image] : [];
}

function ProductFormModal({ product, duplicate = false, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    duplicate ? { ...toForm(product), name: `${product?.name || ''} (copy)` } : toForm(product)
  );
  const [images, setImages] = useState(() => extractImageUrls(product));
  const [urlDraft, setUrlDraft] = useState('');
  const [loadingProduct, setLoadingProduct] = useState(Boolean(product?.id) && !duplicate);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const isEditing = Boolean(product) && !duplicate;

  useEffect(() => {
    if (!product?.id) return undefined;

    let cancelled = false;
    setLoadingProduct(true);
    fetchProductById(product.id)
      .then((full) => {
        if (cancelled || !full) return;
        if (!duplicate) setForm(toForm(full));
        else {
          setForm({ ...toForm(full), name: `${full.name || ''} (copy)` });
        }
        setImages(extractImageUrls(full));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load product images.');
      })
      .finally(() => {
        if (!cancelled) setLoadingProduct(false);
      });

    return () => {
      cancelled = true;
    };
  }, [product?.id, duplicate]);

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
  };

  const addUrl = () => {
    const next = urlDraft.trim();
    if (!next) return;
    try {
      // Allow absolute http(s) URLs
      new URL(next);
    } catch {
      setError('Enter a valid image URL (https://…)');
      return;
    }
    if (images.includes(next)) {
      setError('That image is already in the gallery.');
      return;
    }
    setError('');
    setImages((current) => [...current, next]);
    setUrlDraft('');
  };

  const removeImage = (url) => {
    setImages((current) => current.filter((item) => item !== url));
  };

  const makePrimary = (url) => {
    setImages((current) => [url, ...current.filter((item) => item !== url)]);
  };

  const moveImage = (from, to) => {
    if (to < 0 || to >= images.length) return;
    setImages((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const handleUpload = async (event) => {
    const files = event.target.files;
    if (!files?.length) return;

    setUploading(true);
    setError('');
    try {
      const urls = await uploadProductImages(files);
      setImages((current) => {
        const merged = [...current];
        urls.forEach((url) => {
          if (!merged.includes(url)) merged.push(url);
        });
        return merged;
      });
    } catch (err) {
      setError(err.message || 'Unable to upload images.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!images.length) {
      setError('Add at least one image URL or upload.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        stock: Number(form.stock),
        rating: Number(form.rating),
        images,
        isVisible: form.isVisible,
        badge: form.badgeLabel.trim()
          ? { label: form.badgeLabel.trim(), style: form.badgeStyle.trim() }
          : null,
      };
      const saved = isEditing
        ? await updateProduct(product.id, payload)
        : await createProduct(payload);
      onSaved(saved);
    } catch (err) {
      setError(err.message || 'Unable to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-gray-950/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close product form"
      />
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl sm:p-7">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-500">
              Products
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-950">
              {isEditing ? 'Edit product' : duplicate ? 'Duplicate product' : 'Create product'}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Add multiple photos — first image is the primary cover.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        {loadingProduct ? (
          <div className="flex min-h-48 items-center justify-center text-indigo-500">
            <Loader2 className="size-7 animate-spin" />
          </div>
        ) : (
          <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <Field label="Product name" className="sm:col-span-2">
              <input required value={form.name} onChange={set('name')} />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <textarea required rows={3} value={form.description} onChange={set('description')} />
            </Field>
            <Field label="Category">
              <select value={form.category} onChange={set('category')}>
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </Field>
            <Field label="Stock">
              <input required type="number" min="0" value={form.stock} onChange={set('stock')} />
            </Field>
            <Field label="Price (Ksh)">
              <input required type="number" min="1" value={form.price} onChange={set('price')} />
            </Field>
            <Field label="Old price">
              <input type="number" min="1" value={form.oldPrice} onChange={set('oldPrice')} />
            </Field>
            <Field label="Rating">
              <input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={set('rating')} />
            </Field>
            <Field label="Badge label">
              <input value={form.badgeLabel} onChange={set('badgeLabel')} placeholder="Optional" />
            </Field>

            <div className="sm:col-span-2 space-y-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-gray-800">Product gallery</p>
                  <p className="text-xs text-gray-400">
                    Paste image URLs or upload files. Customers see the full set on the product page.
                  </p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-500 ring-1 ring-indigo-100">
                  {images.length} image{images.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="url"
                    value={urlDraft}
                    onChange={(event) => setUrlDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        addUrl();
                      }
                    }}
                    placeholder="https://… image URL"
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={addUrl}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                >
                  <ImagePlus className="size-4" />
                  Add URL
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60"
                >
                  {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  Upload
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  multiple
                  className="hidden"
                  onChange={handleUpload}
                />
              </div>

              {images.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-8 text-center text-sm text-gray-400">
                  No images yet — add a URL or upload files.
                </div>
              ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((url, index) => (
                    <li
                      key={url}
                      className="group relative overflow-hidden rounded-xl bg-white ring-1 ring-gray-100"
                    >
                      <div className="aspect-square overflow-hidden bg-gray-100">
                        <img src={url} alt="" className="size-full object-cover" />
                      </div>
                      <div className="flex items-center justify-between gap-1 p-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-gray-400">
                          {index === 0 ? (
                            <>
                              <Star className="size-3 fill-amber-400 text-amber-400" />
                              Primary
                            </>
                          ) : (
                            <>
                              <GripVertical className="size-3" />
                              #{index + 1}
                            </>
                          )}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {index > 0 && (
                            <button
                              type="button"
                              onClick={() => moveImage(index, index - 1)}
                              className="rounded-lg px-1.5 py-1 text-[10px] font-bold text-gray-500 hover:bg-gray-50"
                              aria-label="Move image earlier"
                            >
                              ↑
                            </button>
                          )}
                          {index < images.length - 1 && (
                            <button
                              type="button"
                              onClick={() => moveImage(index, index + 1)}
                              className="rounded-lg px-1.5 py-1 text-[10px] font-bold text-gray-500 hover:bg-gray-50"
                              aria-label="Move image later"
                            >
                              ↓
                            </button>
                          )}
                          {index !== 0 && (
                            <button
                              type="button"
                              onClick={() => makePrimary(url)}
                              className="rounded-lg px-1.5 py-1 text-[10px] font-bold text-indigo-500 hover:bg-indigo-50"
                            >
                              Cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(url)}
                            className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                            aria-label="Remove image"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label className="sm:col-span-2 flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-600">
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={set('isVisible')}
                className="size-4 accent-indigo-500"
              />
              Visible in the storefront
            </label>

            {error && (
              <p className="sm:col-span-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {error}
              </p>
            )}

            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-500 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || uploading}
                className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60"
              >
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {submitting ? 'Saving…' : 'Save product'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`admin-field flex flex-col gap-1.5 text-sm ${className}`}>
      <span className="font-semibold text-gray-600">{label}</span>
      {children}
    </label>
  );
}

export default ProductFormModal;
