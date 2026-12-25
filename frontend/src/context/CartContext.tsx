import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi, extractErrorMessage } from '../services/api';
import type { Cart } from '../types';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  itemCount: number;
  refreshCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<boolean>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { notify } = useNotification();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const data = await cartApi.getCart();
      setCart(data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (productId: number, quantity = 1) => {
      if (!isAuthenticated) {
        notify('Please sign in with your email OTP to add items to your cart.', 'info');
        return false;
      }
      try {
        const updated = await cartApi.addItem(productId, quantity);
        setCart(updated);
        notify('Added item to your shopping cart.', 'success');
        return true;
      } catch (err) {
        notify(extractErrorMessage(err, 'Unable to add item to cart.'), 'error');
        return false;
      }
    },
    [isAuthenticated, notify],
  );

  const updateQuantity = useCallback(
    async (itemId: number, quantity: number) => {
      try {
        const updated = await cartApi.updateItem(itemId, quantity);
        setCart(updated);
      } catch (err) {
        notify(extractErrorMessage(err, 'Unable to update quantity.'), 'error');
      }
    },
    [notify],
  );

  const removeItem = useCallback(
    async (itemId: number) => {
      try {
        const updated = await cartApi.removeItem(itemId);
        setCart(updated);
        notify('Removed item from cart.', 'info');
      } catch (err) {
        notify(extractErrorMessage(err, 'Unable to remove item.'), 'error');
      }
    },
    [notify],
  );

  const clearCart = useCallback(async () => {
    try {
      const updated = await cartApi.clearCart();
      setCart(updated);
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to clear cart.'), 'error');
    }
  }, [notify]);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount: cart?.totalItems ?? 0,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
