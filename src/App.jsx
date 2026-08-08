import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import SideNav from './components/SideNav';
import MainContent from './components/MainContent'
import HomePage from './pages/HomePage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryProductsPage from './pages/CategoryProductsPage';
import DealsPage from './pages/DealsPage';
import NewArrivalsPage from './pages/NewArrivalsPage';
import BestSellersPage from './pages/BestSellersPage';
import SearchResultsPage from './pages/SearchResultsPage';
import MyOrdersPage from './pages/MyOrdersPage';
import WishlistPage from './pages/WishlistPage';
import AddressesPage from './pages/AddressesPage';
import AccountSettingsPage from './pages/AccountSettingsPage';
import SupportPage from './pages/SupportPage';
import AuthPage from './pages/AuthPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import CustomerRoute from './components/CustomerRoute';
import AdminRoute from './components/admin/AdminRoute';
import AdminLayout from './components/admin/AdminLayout';
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCartsPage from './pages/admin/AdminCartsPage';

function App() {

  const [navOpen, setNavOpen] = useState(false);

  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />

      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="carts" element={<AdminCartsPage />} />
        </Route>
      </Route>

      <Route
        element={
          <>
            <SideNav isOpen={navOpen}  onClose={() => setNavOpen(false)} />
            <MainContent onMenuClick={() => setNavOpen(true)} />
          </>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:categoryId" element={<CategoryProductsPage />} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/deals" element={<DealsPage />} />
        <Route path="/new-arrivals" element={<NewArrivalsPage />} />
        <Route path="/best-sellers" element={<BestSellersPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route element={<CustomerRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
          <Route path="/orders" element={<MyOrdersPage />} />
          <Route path="/orders/:orderNumber" element={<OrderTrackingPage />} />
          <Route path="/addresses" element={<AddressesPage />} />
          <Route path="/settings" element={<AccountSettingsPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
        </Route>
        <Route path="/support" element={<SupportPage />} />
      </Route>
    </Routes>
  )
}

export default App
