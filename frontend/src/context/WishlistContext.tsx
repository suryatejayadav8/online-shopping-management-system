import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Product } from '../types';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

interface WishlistContextValue {
  items: Product[];
  count: number;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (product: Product) => void;
  removeFromWishlist: (productId: number) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

function getStorageKey(userId?: number): string {
  return userId ? `suryamart_wishlist_${userId}` : 'suryamart_wishlist_guest';
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { notify } = useNotification();
  const storageKey = getStorageKey(user?.id);

  const [items, setItems] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Product[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setItems(raw ? (JSON.parse(raw) as Product[]) : []);
    } catch {
      setItems([]);
    }
  }, [storageKey]);

  const persist = useCallback(
    (next: Product[]) => {
      setItems(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    },
    [storageKey],
  );

  const isInWishlist = useCallback(
    (productId: number) => items.some((p) => p.id === productId),
    [items],
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      const exists = items.some((p) => p.id === product.id);
      if (exists) {
        persist(items.filter((p) => p.id !== product.id));
        notify(`${product.name} removed from wishlist.`, 'info');
      } else {
        persist([product, ...items]);
        notify(`${product.name} saved to wishlist.`, 'success');
      }
    },
    [items, notify, persist],
  );

  const removeFromWishlist = useCallback(
    (productId: number) => {
      persist(items.filter((p) => p.id !== productId));
      notify('Removed from wishlist.', 'info');
    },
    [items, notify, persist],
  );

  const clearWishlist = useCallback(() => {
    persist([]);
    notify('Wishlist cleared.', 'info');
  }, [notify, persist]);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [clearWishlist, isInWishlist, items, removeFromWishlist, toggleWishlist],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
