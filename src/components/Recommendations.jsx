import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import AddToCartButton from './AddToCartButton';
import { fetchProducts, formatProductPrice } from '../lib/productsApi';
import { useProductsRefresh } from '../context/ProductsRefreshContext';

function RecommendationCard({ product }) {
  return (
    <div className="flex items-stretch gap-2 w-full h-30 rounded-xl bg-gray-50 mt-4">
      <Link to={`/products/${product.id}`} className="min-w-[40%] rounded-xl overflow-hidden">
        <img className="w-full h-full object-cover" src={product.image} alt={`${product.name} image`} />
      </Link>
      <div className="flex flex-col items-start justify-center gap-1 pr-2 w-full min-w-0">
        <Link to={`/products/${product.id}`} className="font-bold text-wrap hover:text-indigo-600">{product.name}</Link>
        <p className="text-sm text-gray-500 line-clamp-2">{product.description || product.category}</p>
        <div className="flex items-end justify-between w-full gap-2">
          <h3 className="font-bold">{formatProductPrice(product.price)}</h3>
          <AddToCartButton product={product} size="sm" />
        </div>
      </div>
    </div>
  );
}

function Recommendations() {
  const { version } = useProductsRefresh();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const data = await fetchProducts({ limit: 2, sort: 'rating' });
        if (!cancelled) setProducts(data.products || []);
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [version]);

  return (
    <div className="w-full rounded-2xl bg-white p-4">
      <h2 className="font-bold">You might also like</h2>
      {loading ? (
        <div className="flex justify-center py-8 text-indigo-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <p className="text-sm text-gray-400 mt-4">No suggestions yet.</p>
      ) : (
        products.map((product) => (
          <RecommendationCard key={product.id} product={product} />
        ))
      )}
    </div>
  );
}

export default Recommendations;
