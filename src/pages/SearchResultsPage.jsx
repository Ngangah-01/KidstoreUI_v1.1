import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { fetchProducts, PRODUCT_CATEGORIES } from '../lib/productsApi';
import { useProductsRefresh } from '../context/ProductsRefreshContext';

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const { version } = useProductsRefresh();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!query) {
      setProducts([]);
      setLoading(false);
      setError('');
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    fetchProducts({
      search: query,
      limit: 48,
      sort,
      category: category === 'All' ? undefined : category,
    })
      .then((data) => {
        if (!cancelled) setProducts(data.products || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setProducts([]);
          setError(err.message || 'Unable to search products.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query, category, sort, version]);

  const resultLabel = useMemo(() => {
    if (!query) return 'Enter a search term to find products.';
    if (loading) return 'Searching…';
    return `${products.length} result${products.length === 1 ? '' : 's'} for “${query}”`;
  }, [query, loading, products.length]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-indigo-50 p-2 text-indigo-500">
            <Search className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-black text-gray-950">Search</h1>
            <p className="mt-1 text-sm text-gray-500">{resultLabel}</p>
          </div>
        </div>

        {!query && (
          <form
            className="mt-5 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const nextQuery = new FormData(event.currentTarget).get('q')?.toString().trim();
              if (!nextQuery) return;
              setSearchParams({ q: nextQuery });
            }}
          >
            <input
              name="q"
              defaultValue=""
              placeholder="Try bottles, onesies, monitors..."
              className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
            <button type="submit" className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-bold text-white">
              Search
            </button>
          </form>
        )}
      </section>

      {query && (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {['All', ...PRODUCT_CATEGORIES].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setCategory(option)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${
                    category === option
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : 'border-gray-200 bg-white text-gray-600'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 outline-none sm:ml-auto"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-20 text-indigo-500">
              <Loader2 className="size-8 animate-spin" />
            </div>
          ) : error ? (
            <p className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-600">{error}</p>
          ) : products.length === 0 ? (
            <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
              <p className="font-bold text-gray-900">No products matched “{query}”</p>
              <p className="mt-1 text-sm text-gray-500">Try a different keyword or browse categories.</p>
              <Link
                to="/categories"
                className="mt-5 inline-flex rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-bold text-white"
              >
                Browse categories
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default SearchResultsPage;
