import { Link } from 'react-router-dom';
import { STORE_CATEGORIES } from '../data/categories';

function CategoryCard({ category }) {
    return (
        <Link
            to={`/categories/${category.id}`}
            className="group flex min-w-0 flex-col items-center rounded-2xl p-2 text-center transition hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
            <div className="flex items-center justify-center rounded-full bg-gray-100 p-1 transition group-hover:scale-105">
                <img
                    src={category.img}
                    alt=""
                    className="h-14 w-14 rounded-full object-cover sm:h-16 sm:w-16"
                />
            </div>
            <p className="mt-2 text-xs font-semibold text-gray-700 sm:text-sm">{category.name}</p>
        </Link>
    )
}

function Categories() {
    return (
        <div className="mt-4 rounded-2xl bg-white p-3 shadow-sm sm:p-4">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-4">
                {STORE_CATEGORIES.map((category) => (
                    <CategoryCard key={category.id} category={category} />
                ))}
                <Link
                    to="/categories"
                    className="group flex min-w-0 flex-col items-center rounded-2xl p-2 text-center transition hover:bg-indigo-50"
                >
                    <div className="flex items-center justify-center rounded-full bg-gray-100 p-2">
                        <img src="/more_icon.png" alt="" className="h-10 w-10 rounded-full object-cover sm:h-12 sm:w-12" />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-gray-700 sm:text-sm">View all</p>
                </Link>
            </div>
        </div>
    )
}

export default Categories
