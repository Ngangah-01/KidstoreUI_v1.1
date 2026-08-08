import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  addWishlistItem,
  fetchWishlist,
  moveWishlistToCart,
  removeWishlistItem,
} from '../lib/wishlistApi';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const applyWishlist = useCallback((wishlist) => {
    setItems(wishlist?.items || []);
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setError('');
      return null;
    }

    setLoading(true);
    setError('');
    try {
      const wishlist = await fetchWishlist();
      applyWishlist(wishlist);
      return wishlist;
    } catch (err) {
      setError(err.message || 'Unable to load wishlist.');
      setItems([]);
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, applyWishlist]);

  useEffect(() => {
    if (authLoading) return;
    refreshWishlist();
  }, [authLoading, refreshWishlist]);

  const isSaved = useCallback(
    (productId) => items.some((item) => item.productId === Number(productId)),
    [items]
  );

  const toggleItem = useCallback(async (product) => {
    if (!isAuthenticated) {
      const authError = new Error('Sign in to save items to your wishlist.');
      authError.code = 'AUTH_REQUIRED';
      throw authError;
    }

    setError('');
    const productId = product.id || product.productId;
    try {
      const wishlist = isSaved(productId)
        ? await removeWishlistItem(productId)
        : await addWishlistItem(productId);
      applyWishlist(wishlist);
      return wishlist;
    } catch (err) {
      setError(err.message || 'Unable to update wishlist.');
      throw err;
    }
  }, [isAuthenticated, isSaved, applyWishlist]);

  const removeItem = useCallback(async (productId) => {
    setError('');
    try {
      const wishlist = await removeWishlistItem(productId);
      applyWishlist(wishlist);
      return wishlist;
    } catch (err) {
      setError(err.message || 'Unable to remove wishlist item.');
      throw err;
    }
  }, [applyWishlist]);

  const moveAllToCart = useCallback(async () => {
    setError('');
    try {
      const wishlist = await moveWishlistToCart();
      applyWishlist(wishlist);
      return wishlist;
    } catch (err) {
      setError(err.message || 'Unable to move wishlist items to cart.');
      throw err;
    }
  }, [applyWishlist]);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      loading,
      error,
      isAuthenticated,
      isSaved,
      toggleItem,
      removeItem,
      moveAllToCart,
      refreshWishlist,
    }),
    [
      items,
      loading,
      error,
      isAuthenticated,
      isSaved,
      toggleItem,
      removeItem,
      moveAllToCart,
      refreshWishlist,
    ]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
