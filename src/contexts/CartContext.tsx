import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItem {
  product_id: string;
  variant_id?: string;
  quantity: number;
  name: string;
  variant_title?: string;
  sku?: string;
  price: number; // cents
  image?: string;
}

interface CartCtx {
  cart: CartItem[];
  count: number;
  subtotal: number;
  addToCart: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  removeFromCart: (product_id: string, variant_id?: string) => void;
  updateQty: (product_id: string, qty: number, variant_id?: string) => void;
  clearCart: () => void;
}

const Ctx = createContext<CartCtx | undefined>(undefined);
const KEY = 'ecom_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* ignore */ }
  }, []);

  const save = (next: CartItem[]) => {
    setCart(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const addToCart: CartCtx['addToCart'] = (item, qty = 1) => {
    const idx = cart.findIndex((c) => c.product_id === item.product_id && c.variant_id === item.variant_id);
    if (idx >= 0) {
      const next = [...cart];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
      save(next);
    } else {
      save([...cart, { ...item, quantity: qty }]);
    }
  };

  const removeFromCart: CartCtx['removeFromCart'] = (pid, vid) => {
    save(cart.filter((c) => !(c.product_id === pid && c.variant_id === vid)));
  };

  const updateQty: CartCtx['updateQty'] = (pid, qty, vid) => {
    if (qty <= 0) return removeFromCart(pid, vid);
    save(cart.map((c) => (c.product_id === pid && c.variant_id === vid ? { ...c, quantity: qty } : c)));
  };

  const clearCart = () => save([]);

  const count = cart.reduce((s, c) => s + c.quantity, 0);
  const subtotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  return (
    <Ctx.Provider value={{ cart, count, subtotal, addToCart, removeFromCart, updateQty, clearCart }}>
      {children}
    </Ctx.Provider>
  );
};

export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used within CartProvider');
  return c;
};
