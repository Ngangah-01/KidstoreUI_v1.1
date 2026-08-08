// import React from "react";
import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import ProductCard from "../components/ProductCard";
import { fetchProducts, PRODUCT_CATEGORIES } from "../lib/productsApi";
import { useProductsRefresh } from "../context/ProductsRefreshContext";

const filterChips = ["All", ...PRODUCT_CATEGORIES];

const sortOptions = [
    { value: "newest", label: "Newest First" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "az", label: "Name: A to Z" },
];

function NewArrivalsHero({ count }) {
    return (
        <div className="rounded-2xl p-6 sm:p-8 bg-[linear-gradient(120deg,#615fff,#917efa)]">
            <p className="text-xs font-semibold tracking-wide text-white bg-white/15 inline-block px-3 py-1 rounded-full mb-4">
                {count} new in catalog
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                New Arrivals
            </h1>
            <p className="text-sm text-white/80 max-w-md">
                Fresh picks landing every week, from nursery must-haves to first outfits.
            </p>
        </div>
    );
}

function FilterBar({ active, onSelect, sort, onSort }) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 min-w-0">
                {filterChips.map((chip) => (
                    <button
                        key={chip}
                        type="button"
                        onClick={() => onSelect(chip)}
                        className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full border ${
                            active === chip
                                ? "bg-indigo-500 text-white border-indigo-500"
                                : "text-gray-600 border-gray-200 hover:border-indigo-500 hover:text-indigo-500"
                        }`}
                    >
                        {chip}
                    </button>
                ))}
            </div>
            <select
                value={sort}
                onChange={(e) => onSort(e.target.value)}
                className="shrink-0 text-xs font-semibold text-gray-600 border border-gray-200 rounded-full px-3 py-1.5 outline-0 sm:ml-auto"
            >
                {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

function EmptyState({ filter }) {
    return (
        <div className="bg-white rounded-2xl p-10 text-center">
            <p className="font-bold text-gray-800 mb-1">No new arrivals in {filter} yet</p>
            <p className="text-sm text-gray-400">New stock drops weekly, check back soon.</p>
        </div>
    );
}

function NewArrivalsPage() {
    const { version } = useProductsRefresh();
    const [activeFilter, setActiveFilter] = useState("All");
    const [sort, setSort] = useState("newest");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        (async () => {
            setLoading(true);
            setError("");
            try {
                const apiSort = sort === "price-asc" ? "price_asc" : sort === "price-desc" ? "price_desc" : "newest";
                const data = await fetchProducts({
                    limit: 24,
                    sort: apiSort,
                    category: activeFilter === "All" ? undefined : activeFilter,
                });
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
    }, [activeFilter, sort, version]);

    const visibleArrivals = useMemo(() => {
        const list = [...products];
        if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
        return list;
    }, [products, sort]);

    return (
        <div className="w-full min-w-0 flex flex-col gap-6">
            <NewArrivalsHero count={visibleArrivals.length} />

            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">All New Arrivals</h2>
                    <span className="text-xs font-medium text-gray-400">
                        {visibleArrivals.length} results
                    </span>
                </div>

                <FilterBar
                    active={activeFilter}
                    onSelect={setActiveFilter}
                    sort={sort}
                    onSort={setSort}
                />

                {loading ? (
                    <div className="flex justify-center py-16 text-indigo-500">
                        <Loader2 className="size-8 animate-spin" />
                    </div>
                ) : error ? (
                    <p className="text-sm text-rose-500">{error}</p>
                ) : visibleArrivals.length === 0 ? (
                    <EmptyState filter={activeFilter} />
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                        {visibleArrivals.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default NewArrivalsPage;
