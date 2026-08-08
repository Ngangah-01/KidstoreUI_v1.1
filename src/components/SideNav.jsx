import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BadgePercent,
  Headphones,
  Heart,
  Home,
  LayoutGrid,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  ThumbsUp,
  X,
} from 'lucide-react';

const shopLinks = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/categories', label: 'Categories', icon: LayoutGrid },
  { to: '/deals', label: 'Deals', icon: BadgePercent, badge: 'Hot' },
  { to: '/new-arrivals', label: 'New Arrivals', icon: Sparkles },
  { to: '/best-sellers', label: 'Best Sellers', icon: ThumbsUp },
];

const accountLinks = [
  { to: '/orders', label: 'My Orders', icon: Package },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/addresses', label: 'Addresses', icon: MapPin },
  { to: '/settings', label: 'Account Settings', icon: Settings },
];

function linkClass({ isActive }) {
  return [
    'group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all duration-300',
    isActive
      ? 'side-nav-link active text-white shadow-[0_10px_24px_-12px_rgba(97,95,255,0.85)]'
      : 'text-slate-600 hover:bg-white/70 hover:text-indigo-600 hover:shadow-[0_8px_20px_-16px_rgba(97,95,255,0.55)]',
  ].join(' ');
}

function NavItem({ to, label, icon: Icon, end, badge }) {
  return (
    <NavLink to={to} end={end} className={linkClass}>
      {({ isActive }) => (
        <>
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
              isActive
                ? 'bg-white/20 text-white shadow-inner'
                : 'bg-indigo-50 text-indigo-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
            }`}
          >
            <Icon className="size-4" strokeWidth={isActive ? 2.25 : 1.9} />
          </span>
          <span className="min-w-0 flex-1 truncate tracking-tight">{label}</span>
          {badge && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-sm shadow-rose-200'
              }`}
            >
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

function SideNav({ isOpen, onClose }) {
  const location = useLocation();
  const onCloseRef = useRef(onClose);
  const lastPathRef = useRef(location.pathname);

  onCloseRef.current = onClose;

  useEffect(() => {
    if (lastPathRef.current === location.pathname) return;
    lastPathRef.current = location.pathname;
    onCloseRef.current();
  }, [location.pathname]);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px] xl:hidden" onClick={onClose} />
      )}
      <aside
        className={`
          side-nav fixed inset-y-0 left-0 z-50 flex h-full w-[17.5rem] max-w-[88vw] flex-col justify-between overflow-y-auto
          px-3.5 py-4 transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          xl:static xl:z-30 xl:w-60 xl:max-w-none xl:translate-x-0 xl:self-stretch xl:rounded-2xl
        `}
      >
        <div className="w-full">
          <div className="mb-5 flex items-center justify-between gap-2 px-1.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#615fff,#917efa)] text-white shadow-[0_12px_24px_-12px_rgba(97,95,255,0.9)]">
                <ShoppingBag className="size-5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-extrabold tracking-tight text-slate-900">DropShop</h3>
                <p className="text-[11px] font-medium tracking-wide text-indigo-400">Baby essentials</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-white/80 hover:text-slate-700 xl:hidden"
              aria-label="Close navigation"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-5">
            <div>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Discover
              </p>
              <ul className="flex flex-col gap-1">
                {shopLinks.map((link) => (
                  <li key={link.to}>
                    <NavItem {...link} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="mx-2 h-px bg-gradient-to-r from-transparent via-indigo-200/70 to-transparent" />

            <div>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Account
              </p>
              <ul className="flex flex-col gap-1">
                {accountLinks.map((link) => (
                  <li key={link.to}>
                    <NavItem {...link} />
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-6 w-full px-0.5 pb-1">
          <NavLink
            to="/support"
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-2xl border p-3.5 transition-all duration-300',
                isActive
                  ? 'border-indigo-300 bg-indigo-50 shadow-sm'
                  : 'border-white/70 bg-white/55 hover:border-indigo-200 hover:bg-white hover:shadow-[0_12px_28px_-18px_rgba(97,95,255,0.55)]',
              ].join(' ')
            }
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#615fff,#917efa)] text-white shadow-md shadow-indigo-200/60">
              <Headphones className="size-4" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800">Need help?</p>
              <p className="text-xs text-slate-500">Talk to support</p>
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}

export default SideNav;
