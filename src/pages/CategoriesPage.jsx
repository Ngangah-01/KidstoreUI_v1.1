import { ChevronRight, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { STORE_CATEGORIES } from '../data/categories';

function CategoryCard({ category }) {
    return (
        <Link
            to={`/categories/${category.id}`}
            className="group flex min-w-0 flex-col rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
            <div className="flex items-center gap-3 mb-3">
                <div className="rounded-full bg-gray-100 p-1 shrink-0">
                    <img
                        src={category.img}
                        alt={`${category.name} image`}
                        className="h-14 w-14 object-cover rounded-full"
                    />
                </div>
                <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 leading-tight truncate">
                        {category.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-gray-400">{category.description}</p>
                </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
                {category.subcategories.map((sub) => (
                    <span
                        key={sub}
                        className="text-[11px] font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-full"
                    >
                        {sub}
                    </span>
                ))}
            </div>

            <span className="mt-auto flex items-center justify-between text-sm font-semibold text-indigo-500 group-hover:text-indigo-600">
                Shop {category.name}
                <ChevronRight className="size-4" />
            </span>
        </Link>
    );
}

function CategoriesPage() {
    const navigate = useNavigate();

    const handleSearch = (event) => {
        event.preventDefault();
        const query = new FormData(event.currentTarget).get('query')?.trim();
        if (query) navigate(`/new-arrivals?search=${encodeURIComponent(query)}`);
    };

    return (
        <div className="w-full min-w-0 flex flex-col gap-6">
            <div className="rounded-2xl bg-[linear-gradient(120deg,#EFF3E4_0%,#E4EEDC_32%,#F3E6D8_68%,#F8D9C4_100%)] p-5 sm:p-8">
                <p className="mb-4 inline-block rounded-full bg-white/70 px-3 py-1 text-xs font-semibold tracking-wide text-[#5B7052]">
                    {STORE_CATEGORIES.length} curated departments
                </p>
                <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">Shop by category</h1>
                <p className="mb-5 max-w-md text-sm text-gray-600">
                    Choose a department to browse products you can add directly to your cart.
                </p>
                <form onSubmit={handleSearch} className="flex max-w-md items-center rounded-2xl bg-white p-3 shadow">
                    <Search className="mr-2 size-4 shrink-0 text-gray-400" />
                    <input name="query" className="w-full min-w-0 text-sm text-gray-700 outline-0" placeholder="Search products..." />
                </form>
            </div>

            <div>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-bold text-gray-900">All Categories</h2>
                    <span className="text-xs font-medium text-gray-400">
                        {STORE_CATEGORIES.length} categories
                    </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {STORE_CATEGORIES.map((category) => (
                        <CategoryCard key={category.id} category={category} />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default CategoriesPage;