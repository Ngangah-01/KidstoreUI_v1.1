import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import ProductCard from './ProductCard';
import { fetchProducts } from '../lib/productsApi';
import { useProductsRefresh } from '../context/ProductsRefreshContext';

function BestDealsSection() {
  const { version } = useProductsRefresh();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchProducts({ limit: 24, sort: 'newest' })
      .then((data) => {
        if (cancelled) return;
        const allProducts = data.products || [];
        const discounted = allProducts.filter((product) => product.oldPrice > product.price);
        setProducts((discounted.length ? discounted : allProducts).slice(0, 4));
      })
      .catch(() => { if (!cancelled) setProducts([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [version]);

  return (
    <section className="w-full px-0 py-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Best Deals for You</h2>
        <Link to="/deals" className="text-xs font-semibold text-indigo-500">View all</Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12 text-indigo-500"><Loader2 className="size-7 animate-spin" /></div>
      ) : products.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-sm text-gray-500">No deals available yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </section>
  );
}

export default BestDealsSection;
