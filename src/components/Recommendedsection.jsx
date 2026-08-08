// import React from "react";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { fetchProducts } from "../lib/productsApi";
import { useProductsRefresh } from "../context/ProductsRefreshContext";

function RecommendedSection() {
  const { version } = useProductsRefresh();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchProducts({ limit: 4, sort: "newest" });
        if (!cancelled) setProducts(data.products || []);
      } catch (err) {
        if (!cancelled) {
          setProducts([]);
          setError(err.message || "Unable to load products.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [version]);

  return (
    <section className="w-full px-0 py-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-gray-900">Recommended for You</h2>
        <button type="button" className="text-xs font-medium text-gray-400">
          View All
        </button>
      </div>

      {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-64 rounded-2xl bg-white/70 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <p className="text-sm text-rose-500">{error}</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-gray-400">No products yet. Check back soon.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export default RecommendedSection;
