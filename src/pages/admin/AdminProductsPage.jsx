import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  Copy,
  Eye,
  EyeOff,
  Package,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Wallet,
} from 'lucide-react';
import ProductFormModal from '../../components/admin/ProductFormModal';
import BulkImportModal from '../../components/admin/BulkImportModal';
import {
  PRODUCT_CATEGORIES,
  deleteProduct,
  fetchProducts,
  formatProductPrice,
  getDiscountLabel,
  toggleProductVisibility,
} from '../../lib/productsApi';
import { useProductsRefresh } from '../../context/ProductsRefreshContext';
import {
  EmptyState,
  ErrorBanner,
  FilterSelect,
  IconButton,
  LoadingState,
  PageHeader,
  Pagination,
  SearchInput,
  StatCard,
  StatusBadge,
} from '../../components/admin/ui';

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

const CATEGORY_OPTIONS = [
  { value: '', label: 'All categories' },
  ...PRODUCT_CATEGORIES.map((category) => ({ value: category, label: category })),
];

const STOCK_OPTIONS = [
  { value: '', label: 'All products' },
  { value: 'visible', label: 'Visible only' },
  { value: 'hidden', label: 'Hidden only' },
  { value: 'low', label: 'Low stock (≤5)' },
  { value: 'out', label: 'Out of stock' },
];

function matchesView(product, view) {
  if (view === 'visible') return product.isVisible;
  if (view === 'hidden') return !product.isVisible;
  if (view === 'low') return product.stock > 0 && product.stock <= 5;
  if (view === 'out') return product.stock === 0;
  return true;
}

function AdminProductsPage() {
  const { refreshProducts } = useProductsRefresh();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [formState, setFormState] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts({
        page,
        limit: PAGE_SIZE,
        includeHidden: true,
        search,
        category,
        sort,
      });
      setProducts(data.products || []);
      setMeta(data.pagination || null);
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, sort]);

  useEffect(() => {
    const timer = setTimeout(loadProducts, 250);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const resetToFirstPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const runAction = async (productId, action, message) => {
    setBusyId(productId);
    setError('');
    try {
      await action();
      await loadProducts();
      refreshProducts();
      if (message) setNotice(message);
    } catch (err) {
      setError(err.message || 'Product action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    runAction(product.id, () => deleteProduct(product.id), `Deleted "${product.name}".`);
  };

  const handleSaved = async () => {
    setFormState(null);
    setNotice('Product saved.');
    await loadProducts();
    refreshProducts();
  };

  const handleImported = async (count) => {
    setImportOpen(false);
    setNotice(`Imported ${count} product${count === 1 ? '' : 's'}.`);
    setPage(1);
    await loadProducts();
    refreshProducts();
  };

  const visible = products.filter((product) => matchesView(product, view));
  const inventoryValue = products.reduce(
    (sum, product) => sum + product.price * product.stock,
    0
  );
  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 5).length;
  const outOfStock = products.filter((product) => product.stock === 0).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Products"
        description="Create, duplicate, edit, hide, and remove everything the storefront sells."
        actions={
          <>
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              <Upload className="size-4" />
              Bulk import
            </button>
            <button
              type="button"
              onClick={() => setFormState({ product: undefined, duplicate: false })}
              className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              <Plus className="size-4" />
              Add product
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Boxes}
          label="Products on this page"
          value={products.length}
          hint={meta ? `${meta.total} total in catalog` : undefined}
        />
        <StatCard
          icon={Wallet}
          tone="emerald"
          label="Inventory value"
          value={formatProductPrice(inventoryValue)}
          hint="Price × stock on this page"
        />
        <StatCard icon={AlertTriangle} tone="amber" label="Low stock" value={lowStock} hint="5 or fewer left" />
        <StatCard icon={Package} tone="rose" label="Out of stock" value={outOfStock} hint="Needs restocking" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row">
        <SearchInput
          value={search}
          onChange={resetToFirstPage(setSearch)}
          placeholder="Search by product name or description..."
        />
        <div className="flex flex-wrap gap-3">
          <FilterSelect
            label="Category"
            value={category}
            onChange={resetToFirstPage(setCategory)}
            options={CATEGORY_OPTIONS}
          />
          <FilterSelect label="Show" value={view} onChange={setView} options={STOCK_OPTIONS} />
          <FilterSelect
            label="Sort"
            value={sort}
            onChange={resetToFirstPage(setSort)}
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {notice && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </p>
      )}

      {loading ? (
        <LoadingState label="Loading products" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((product) => {
                  const discount = getDiscountLabel(product);
                  return (
                    <tr key={product.id} className="text-sm text-gray-600 hover:bg-gray-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="size-11 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                            {product.image && (
                              <img src={product.image} alt="" className="size-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-64 truncate font-bold text-gray-900">
                              {product.name}
                            </p>
                            <p className="max-w-64 truncate text-xs text-gray-400">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{product.category}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800">
                          {formatProductPrice(product.price)}
                        </p>
                        {discount && (
                          <p className="text-xs text-emerald-600">
                            {discount} off {formatProductPrice(product.oldPrice)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {product.stock === 0 ? (
                          <StatusBadge value="out of stock" tone="red" />
                        ) : (
                          <span className={product.stock <= 5 ? 'font-bold text-amber-600' : ''}>
                            {product.stock}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">{Number(product.rating).toFixed(1)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge value={product.isVisible ? 'visible' : 'hidden'} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <IconButton
                            label={product.isVisible ? 'Hide from storefront' : 'Show in storefront'}
                            disabled={busyId === product.id}
                            onClick={() =>
                              runAction(
                                product.id,
                                () => toggleProductVisibility(product.id),
                                product.isVisible
                                  ? `"${product.name}" is now hidden.`
                                  : `"${product.name}" is now visible.`
                              )
                            }
                          >
                            {product.isVisible ? <EyeOff /> : <Eye />}
                          </IconButton>
                          <IconButton
                            label="Duplicate product"
                            onClick={() => setFormState({ product, duplicate: true })}
                          >
                            <Copy />
                          </IconButton>
                          <IconButton
                            label="Edit product"
                            onClick={() => setFormState({ product, duplicate: false })}
                          >
                            <Pencil />
                          </IconButton>
                          <IconButton
                            label="Delete product"
                            danger
                            disabled={busyId === product.id}
                            onClick={() => handleDelete(product)}
                          >
                            <Trash2 />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {visible.length === 0 && (
            <EmptyState
              icon={Boxes}
              title="No products match these filters"
              description="Try clearing the search or switching the category and stock filters."
            />
          )}

          <Pagination pagination={meta} onPageChange={setPage} />
        </div>
      )}

      {formState && (
        <ProductFormModal
          product={formState.product}
          duplicate={formState.duplicate}
          onClose={() => setFormState(null)}
          onSaved={handleSaved}
        />
      )}

      {importOpen && (
        <BulkImportModal onClose={() => setImportOpen(false)} onImported={handleImported} />
      )}
    </div>
  );
}

export default AdminProductsPage;
