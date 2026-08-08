import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Topbar from './Topbar';
import MyCart from './MyCart';
import Recommendations from './Recommendations';
import RecentlyViewed from './RecentlyViewed';

const CART_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

function MainContent({ onMenuClick }) {
  const [cartOpen, setCartOpen] = useState(false);

  const closeCart = () => setCartOpen(false);
  const toggleCart = () => setCartOpen((open) => !open);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 py-2 sm:gap-4 sm:py-4 xl:overflow-hidden">
      <div className="sticky top-2 z-40 shrink-0 bg-[#f0f0f8]/90 backdrop-blur-md xl:static xl:top-auto xl:bg-transparent xl:backdrop-blur-none">
        <Topbar onMenuClick={onMenuClick} onCartClick={toggleCart} cartOpen={cartOpen} />
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-x-clip xl:flex-row xl:items-start xl:overflow-y-auto">
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>

        {/* Desktop: width breathes open/closed so main flexes smoothly */}
        <aside
          className={`hidden shrink-0 flex-col gap-4 overflow-hidden xl:flex ${
            cartOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
          style={{
            width: cartOpen ? '20rem' : '0rem',
            opacity: cartOpen ? 1 : 0,
            transition: `width 600ms ${CART_EASE}, opacity 480ms ${CART_EASE}`,
          }}
          aria-hidden={!cartOpen}
        >
          <div className="flex w-80 flex-col gap-4">
            <MyCart onClose={closeCart} />
            <Recommendations />
            <RecentlyViewed />
          </div>
        </aside>
      </div>

      {/* Mobile / tablet: slide-over drawer */}
      <div
        className={`fixed inset-0 z-[70] xl:hidden ${
          cartOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!cartOpen}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/35"
          style={{
            opacity: cartOpen ? 1 : 0,
            transition: `opacity 500ms ${CART_EASE}`,
          }}
          onClick={closeCart}
          tabIndex={cartOpen ? 0 : -1}
          aria-label="Close cart"
        />
        <aside
          className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col gap-4 overflow-y-auto bg-[#f0f0f8] p-4 shadow-2xl"
          style={{
            transform: cartOpen ? 'translateX(0)' : 'translateX(100%)',
            transition: `transform 600ms ${CART_EASE}`,
          }}
        >
          <MyCart onClose={closeCart} />
          <Recommendations />
          <RecentlyViewed />
        </aside>
      </div>
    </div>
  );
}

export default MainContent;
