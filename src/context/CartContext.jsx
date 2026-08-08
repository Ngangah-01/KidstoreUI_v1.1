import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  addCartItem,
  clearServerCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '../lib/cartApi';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'dropshop:guest-cart';

function readGuestItems() {
  try {
    const stored = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveGuestItems(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function guestItemFromProduct(product, quantity, color) {
  return {
    id: `guest-${product.id}-${color}`,
    productId: product.id,
    name: product.name,
    image: product.image || product.img || product.images?.[0]?.url || '',
    description: product.category || '',
    price: Number(product.price),
    quantity,
    color,
    inStock: product.inStock !== false,
  };
}

export function CartProvider({ children }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [items, setItems] = useState(() => readGuestItems());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [syncedUserId, setSyncedUserId] = useState(null);
  const syncingRef = useRef(false);

  const applyCart = useCallback((cart) => {
    setItems(cart.items);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      const guestItems = readGuestItems();
      setItems(guestItems);
      setError('');
      return { items: guestItems };
    }

    setLoading(true);
    setError('');
    try {
      const cart = await fetchCart();
      applyCart(cart);
      return cart;
    } catch (err) {
      setError(err.message || 'Unable to load cart.');
      setItems([]);
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, applyCart]);

  useEffect(() => {
    if (authLoading) return;
    if (syncingRef.current) return;

    const syncCart = async () => {
      if (!isAuthenticated) {
        setSyncedUserId(null);
        setItems(readGuestItems());
        return;
      }

      syncingRef.current = true;
      setLoading(true);
      setError('');
      try {
        const guestItems = readGuestItems();
        let cart = await fetchCart();
        for (const item of guestItems) {
          cart = await addCartItem({
            productId: item.productId,
            quantity: item.quantity,
            color: item.color,
          });
        }
        localStorage.removeItem(GUEST_CART_KEY);
        applyCart(cart);
        setSyncedUserId(user.id);
      } catch (err) {
        setError(err.message || 'Unable to sync your cart.');
        try {
          const cart = await fetchCart();
          applyCart(cart);
        } catch {
          setItems([]);
        }
        setSyncedUserId(user.id);
      } finally {
        syncingRef.current = false;
        setLoading(false);
      }
    };

    syncCart();
  }, [authLoading, isAuthenticated, user?.id, applyCart]);

  const addItem = useCallback(async (product, quantity = 1, color = 'Default') => {
    setError('');

    if (!isAuthenticated) {
      const guestItems = readGuestItems();
      const existingIndex = guestItems.findIndex(
        (item) => item.productId === product.id && item.color === color
      );
      const nextItems = [...guestItems];
      if (existingIndex >= 0) {
        nextItems[existingIndex] = {
          ...nextItems[existingIndex],
          quantity: nextItems[existingIndex].quantity + quantity,
        };
      } else {
        nextItems.push(guestItemFromProduct(product, quantity, color));
      }
      saveGuestItems(nextItems);
      setItems(nextItems);
      return { items: nextItems };
    }

    try {
      const cart = await addCartItem({
        productId: product.id,
        quantity,
        color,
      });
      applyCart(cart);
      return cart;
    } catch (err) {
      setError(err.message || 'Unable to add item to cart.');
      throw err;
    }
  }, [isAuthenticated, applyCart]);

  const removeItem = useCallback(async (itemId) => {
    setError('');

    if (!isAuthenticated) {
      const nextItems = readGuestItems().filter((item) => item.id !== itemId);
      saveGuestItems(nextItems);
      setItems(nextItems);
      return { items: nextItems };
    }

    try {
      const cart = await removeCartItem(itemId);
      applyCart(cart);
      return cart;
    } catch (err) {
      setError(err.message || 'Unable to remove item.');
      throw err;
    }
  }, [isAuthenticated, applyCart]);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    setError('');

    if (!isAuthenticated) {
      const nextItems = readGuestItems()
        .map((item) => (item.id === itemId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0);
      saveGuestItems(nextItems);
      setItems(nextItems);
      return { items: nextItems };
    }

    try {
      if (quantity <= 0) {
        const cart = await removeCartItem(itemId);
        applyCart(cart);
        return cart;
      }
      const cart = await updateCartItem(itemId, quantity);
      applyCart(cart);
      return cart;
    } catch (err) {
      setError(err.message || 'Unable to update quantity.');
      throw err;
    }
  }, [isAuthenticated, applyCart]);

  const clearCart = useCallback(async () => {
    setError('');

    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setItems([]);
      return { items: [] };
    }

    try {
      const cart = await clearServerCart();
      applyCart(cart);
      return cart;
    } catch (err) {
      setError(err.message || 'Unable to clear cart.');
      throw err;
    }
  }, [isAuthenticated, applyCart]);

  const value = useMemo(() => {
    const count = items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

    return {
      items,
      count,
      subtotal,
      isEmpty: items.length === 0,
      loading,
      error,
      authLoading,
      ready: !authLoading && (!isAuthenticated || syncedUserId === user?.id),
      isAuthenticated,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      refreshCart,
    };
  }, [
    items,
    loading,
    error,
    authLoading,
    syncedUserId,
    user?.id,
    isAuthenticated,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refreshCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
