import { useEffect, useState } from 'react';
import { Loader2, Star, Trophy } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { fetchProducts, PRODUCT_CATEGORIES } from '../lib/productsApi';
import { useProductsRefresh } from '../context/ProductsRefreshContext';

function BestSellersPage() {
  const { version } = useProductsRefresh();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetchProducts({ limit: 50, sort: 'rating', category: category === 'All' ? '' : category })
      .then((data) => { if (!cancelled) setProducts(data.products || []); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Unable to load best sellers.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category, version]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-500 p-6 text-white shadow-sm sm:p-8">
        <Trophy className="size-9 text-amber-300" />
        <h1 className="mt-3 text-3xl font-black">Customer favourites</h1>
        <p className="mt-2 flex items-center gap-2 text-sm text-indigo-100"><Star className="size-4 fill-amber-300 text-amber-300" /> Our highest-rated products, all ready to open and add to cart.</p>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {['All', ...PRODUCT_CATEGORIES].map((option) => (
          <button key={option} type="button" onClick={() => setCategory(option)} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${category === option ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-200 bg-white text-gray-600'}`}>{option}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-indigo-500"><Loader2 className="size-8 animate-spin" /></div>
      ) : error ? (
        <p className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-600">{error}</p>
      ) : products.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center"><p className="font-bold text-gray-900">No products found</p><p className="mt-1 text-sm text-gray-500">Try another category.</p></div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </div>
  );
}

export default BestSellersPage;
