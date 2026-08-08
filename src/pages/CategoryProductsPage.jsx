import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getCategoryById } from '../data/categories';
import { fetchProducts } from '../lib/productsApi';
import { useProductsRefresh } from '../context/ProductsRefreshContext';

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

function CategoryProductsPage() {
  const { categoryId } = useParams();
  const { version } = useProductsRefresh();
  const category = getCategoryById(categoryId);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    if (!category) return undefined;

    let cancelled = false;
    setLoading(true);
    setError('');

    fetchProducts({
      limit: 50,
      category: category.name,
      sort,
    })
      .then((data) => {
        if (!cancelled) setProducts(data.products || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setProducts([]);
          setError(err.message || 'Unable to load products.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, sort, version]);

  const visibleProducts = useMemo(() => products, [products]);

  if (!category) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="font-bold text-gray-800">Category not found</p>
        <Link to="/categories" className="mt-3 inline-flex text-sm font-semibold text-indigo-500">
          Back to categories
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <Link
          to="/categories"
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-500 hover:text-indigo-600"
        >
          <ArrowLeft className="size-4" />
          All categories
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <div className="size-16 shrink-0 overflow-hidden rounded-full bg-gray-100 p-1">
              <img src={category.img} alt="" className="size-full rounded-full object-cover" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{category.name}</h1>
              <p className="mt-1 text-sm text-gray-500">{category.description}</p>
            </div>
          </div>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="w-full rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 outline-none sm:ml-auto sm:w-auto"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {category.subcategories.map((subcategory) => (
            <span
              key={subcategory}
              className="rounded-full bg-gray-50 px-3 py-1 text-xs font-medium text-gray-500"
            >
              {subcategory}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-indigo-500">
          <Loader2 className="size-8 animate-spin" />
        </div>
      ) : error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>
      ) : visibleProducts.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="font-bold text-gray-800">No products in {category.name} yet</p>
          <p className="mt-1 text-sm text-gray-400">
            Add products in this category from the admin dashboard to start shopping here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default CategoryProductsPage;
