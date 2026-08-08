import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  Menu,
  PackageCheck,
  ShoppingCart,
  Store,
  Users,
  X,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navigation = [
  {
    group: 'Insights',
    items: [
      { to: '/admin', label: 'Overview', hint: 'Sales & health', icon: BarChart3, end: true },
    ],
  },
  {
    group: 'Manage',
    items: [
      { to: '/admin/products', label: 'Products', hint: 'Catalog & stock', icon: Boxes },
      { to: '/admin/orders', label: 'Orders', hint: 'Fulfillment', icon: PackageCheck },
      { to: '/admin/users', label: 'Users', hint: 'Accounts & roles', icon: Users },
      { to: '/admin/carts', label: 'Carts', hint: 'Live shopping', icon: ShoppingCart },
    ],
  },
];

function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/auth', { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex size-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#615fff,#917efa)] text-white">
          <Store className="size-5" />
        </div>
        <div>
          <p className="font-bold text-gray-950">DropShop</p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-500">Admin</p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3">
        {navigation.map(({ group, items }) => (
          <div key={group} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gray-300">
              {group}
            </p>
            {items.map(({ to, label, hint, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                    isActive
                      ? 'bg-indigo-500 text-white shadow-sm'
                      : 'text-gray-500 hover:bg-indigo-50 hover:text-indigo-600'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="size-4.5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{label}</span>
                      <span
                        className={`block text-[10px] ${
                          isActive ? 'text-white/70' : 'text-gray-400'
                        }`}
                      >
                        {hint}
                      </span>
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-gray-100 p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
        >
          <Store className="size-4.5" />
          View store
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-500 hover:bg-rose-50"
        >
          <LogOut className="size-4.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[80] flex overflow-hidden bg-[#f4f5fb] font-['Quicksand',sans-serif]">
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-gray-100 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="absolute right-3 top-3 rounded-lg p-2 text-gray-400 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="size-5" />
        </button>
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-18 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-gray-200 p-2 text-gray-600 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-gray-400">Signed in as administrator</p>
              <p className="truncate text-sm font-bold text-gray-900">
                {user?.firstName} {user?.lastName}
                <span className="ml-2 hidden text-xs font-medium text-gray-400 sm:inline">
                  {user?.email}
                </span>
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-100"
          >
            <Store className="size-4" />
            <span className="hidden sm:inline">View store</span>
          </Link>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
