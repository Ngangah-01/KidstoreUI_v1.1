import { useEffect, useMemo, useState } from 'react';
import { Loader2, Tag } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { fetchProducts, PRODUCT_CATEGORIES } from '../lib/productsApi';
import { useProductsRefresh } from '../context/ProductsRefreshContext';

function DealsPage() {
  const { version } = useProductsRefresh();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('price_asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetchProducts({ limit: 100, sort })
      .then((data) => { if (!cancelled) setProducts(data.products || []); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Unable to load deals.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [sort, version]);

  const deals = useMemo(() => products.filter((product) => {
    const discounted = product.oldPrice && product.oldPrice > product.price;
    return discounted && (category === 'All' || product.category === category);
  }), [category, products]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <section className="rounded-3xl bg-gradient-to-br from-rose-500 to-orange-400 p-6 text-white shadow-sm sm:p-8">
        <Tag className="size-8" />
        <h1 className="mt-3 text-3xl font-black">Deals worth smiling about</h1>
        <p className="mt-2 max-w-xl text-sm text-white/85">Save on genuine products from the live DropShop catalogue. Prices and availability update automatically.</p>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['All', ...PRODUCT_CATEGORIES].map((option) => (
            <button key={option} type="button" onClick={() => setCategory(option)} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${category === option ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-200 bg-white text-gray-600'}`}>{option}</button>
          ))}
        </div>
        <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 outline-none sm:ml-auto">
          <option value="price_asc">Lowest price</option>
          <option value="price_desc">Highest price</option>
          <option value="rating">Top rated</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-indigo-500"><Loader2 className="size-8 animate-spin" /></div>
      ) : error ? (
        <p className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-600">{error}</p>
      ) : deals.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center"><p className="font-bold text-gray-900">No discounted products in this category right now</p><p className="mt-1 text-sm text-gray-500">Try another category or check back soon.</p></div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {deals.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </div>
  );
}

export default DealsPage;
