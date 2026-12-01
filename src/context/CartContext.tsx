import React, { createContext, useState, useEffect, useContext } from 'react';
import type { Product, ProductVariant } from '@/lib/mockData';

// ─── Types ───────────────────────────────────────────────────────────────────

export type CartItem = {
  productId: string;
  productName: string;
  productImage: string;
  variantId?: string;
  variantLabel?: string;
  price: number;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (product: Product, variant?: ProductVariant, qty?: number) => void;
  removeFromCart: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, variantId: string | undefined, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
};

// ─── Storage Key ──────────────────────────────────────────────────────────────

const STORAGE_KEY = 'strand_cart';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Unique key per line-item (product + optional variant) */
const itemKey = (productId: string, variantId?: string): string =>
  variantId ? `${productId}__${variantId}` : productId;

const loadCart = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: CartItem[] = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return [];
};

const saveCart = (items: CartItem[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

// ─── Context ──────────────────────────────────────────────────────────────────

export const CartContext = createContext<CartContextType>({
  items: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  totalItems: 0,
  totalPrice: 0,
});

// ─── Provider ────────────────────────────────────────────────────────────────

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  // Rehydrate cart from localStorage on mount
  useEffect(() => {
    setItems(loadCart());
  }, []);

  // Persist cart whenever it changes
  useEffect(() => {
    saveCart(items);
  }, [items]);

  // ── addToCart ──────────────────────────────────────────────────────────────

  const addToCart = (product: Product, variant?: ProductVariant, qty: number = 1): void => {
    const key = itemKey(product.id, variant?.id);

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => itemKey(item.productId, item.variantId) === key
      );

      if (existingIndex !== -1) {
        // Increment quantity of existing line-item
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + qty,
        };
        return updated;
      }

      // Determine price: variant price overrides product base price
      const price =
        variant?.price !== undefined ? variant.price : product.price;

      const newItem: CartItem = {
        productId: product.id,
        productName: product.name,
        productImage: Array.isArray(product.images)
          ? product.images[0]
          : (product as unknown as Record<string, string>).image ?? '',
        variantId: variant?.id,
        variantLabel: variant?.label,
        price,
        quantity: qty,
      };

      return [...prev, newItem];
    });
  };

  // ── removeFromCart ─────────────────────────────────────────────────────────

  const removeFromCart = (productId: string, variantId?: string): void => {
    const key = itemKey(productId, variantId);
    setItems((prev) =>
      prev.filter((item) => itemKey(item.productId, item.variantId) !== key)
    );
  };

  // ── updateQuantity ─────────────────────────────────────────────────────────

  const updateQuantity = (
    productId: string,
    variantId: string | undefined,
    qty: number
  ): void => {
    const key = itemKey(productId, variantId);

    if (qty <= 0) {
      // Remove the item if quantity drops to zero or below
      removeFromCart(productId, variantId);
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        itemKey(item.productId, item.variantId) === key
          ? { ...item, quantity: qty }
          : item
      )
    );
  };

  // ── clearCart ──────────────────────────────────────────────────────────────

  const clearCart = (): void => {
    setItems([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  // ── Derived totals ─────────────────────────────────────────────────────────

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
