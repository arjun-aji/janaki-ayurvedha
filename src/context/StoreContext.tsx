'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, Product } from '@/types/store';

const CART_STORAGE_KEY = 'janaki_ayurvedha_cart_v2';
const WISHLIST_STORAGE_KEY = 'janaki_ayurvedha_wishlist_v2';

interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'warning';
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isAccountOpen: boolean;
  toasts: ToastMessage[];
  setIsCartOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  setIsAccountOpen: (open: boolean) => void;
  addToCart: (product: Product, variantId?: string, quantity?: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Hydration-safe defaults; actual storage loads on mount in useEffect
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_STORAGE_KEY);
      if (rawCart !== null) {
        const parsed = JSON.parse(rawCart);
        if (Array.isArray(parsed)) {
          setCart(parsed.filter((item) => item && typeof item.productId === 'string'));
        }
      }

      const rawWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (rawWishlist !== null) {
        const parsed = JSON.parse(rawWishlist);
        if (Array.isArray(parsed)) {
          setWishlist(parsed.filter((id) => typeof id === 'string'));
        }
      }
    } catch {
      setCart([]);
      setWishlist([]);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist, hydrated]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const addToCart = useCallback(
    (product: Product, variantId?: string, quantity = 1) => {
      const variants = Array.isArray(product.variants) ? product.variants : [];
      const chosenVariant =
        variants.find((v) => v.id === variantId) ??
        variants.find((v) => v.price === product.price) ??
        variants[0] ?? {
          id: `${product.id}-default`,
          label: product.weightQuantity || 'Standard Pack',
          price: Number(product.price ?? product.regularPrice ?? 0) || 0,
          regularPrice: Number(product.regularPrice ?? product.price ?? 0) || 0
        };

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === product.id && item.variantId === chosenVariant.id
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantId: chosenVariant.id,
            variantLabel: chosenVariant.label,
            name: product.name,
            brandName: product.brandName,
            price: chosenVariant.price,
            image: product.image,
            slug: product.slug,
            quantity,
            weightGrams: chosenVariant.weightGrams ?? product.weightGrams
          }
        ];
      });

      showToast(`Added ${product.name} (${chosenVariant.label}) to bag`);
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (productId: string, variantId: string) => {
      setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
      showToast('Removed item from bag', 'info');
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.variantId === variantId) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlist((prev) => {
        const exists = prev.includes(product.id);
        const next = exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
        showToast(
          exists ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`,
          'info'
        );
        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        cartSubtotal,
        isCartOpen,
        isSearchOpen,
        isAccountOpen,
        toasts,
        setIsCartOpen,
        setIsSearchOpen,
        setIsAccountOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        showToast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
