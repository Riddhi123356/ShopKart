import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CartContext = createContext(null);

const GUEST_CART_KEY = "guest_cart";

const readGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
  } catch {
    return [];
  }
};
const writeGuestCart = (items) => localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]); // normalized: { product: {...}, qty }
  const [loading, setLoading] = useState(false);

  const fetchServerCart = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/cart");
      setItems(data.cart.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const mergeGuestCartIntoServer = useCallback(async () => {
    const guestItems = readGuestCart();
    if (guestItems.length === 0) return fetchServerCart();
    setLoading(true);
    try {
      for (const gi of guestItems) {
        await api.post("/cart", { productId: gi.product._id, qty: gi.qty });
      }
      localStorage.removeItem(GUEST_CART_KEY);
      await fetchServerCart();
    } catch {
      await fetchServerCart();
    } finally {
      setLoading(false);
    }
  }, [fetchServerCart]);

  useEffect(() => {
    if (user) {
      mergeGuestCartIntoServer();
    } else {
      setItems(readGuestCart());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addToCart = async (product, qty = 1) => {
    if (user) {
      const { data } = await api.post("/cart", { productId: product._id, qty });
      setItems(data.cart.items);
    } else {
      const current = readGuestCart();
      const existing = current.find((i) => i.product._id === product._id);
      let updated;
      if (existing) {
        updated = current.map((i) =>
          i.product._id === product._id ? { ...i, qty: i.qty + qty } : i
        );
      } else {
        updated = [...current, { product, qty }];
      }
      writeGuestCart(updated);
      setItems(updated);
    }
    toast.success("Added to cart");
  };

  const updateQty = async (productId, qty) => {
    if (user) {
      const { data } = await api.put(`/cart/${productId}`, { qty });
      setItems(data.cart.items);
    } else {
      let current = readGuestCart();
      if (qty <= 0) {
        current = current.filter((i) => i.product._id !== productId);
      } else {
        current = current.map((i) => (i.product._id === productId ? { ...i, qty } : i));
      }
      writeGuestCart(current);
      setItems(current);
    }
  };

  const removeFromCart = async (productId) => {
    if (user) {
      const { data } = await api.delete(`/cart/${productId}`);
      setItems(data.cart.items);
    } else {
      const current = readGuestCart().filter((i) => i.product._id !== productId);
      writeGuestCart(current);
      setItems(current);
    }
    toast.success("Removed from cart");
  };

  const clearCart = async () => {
    if (user) {
      await api.delete("/cart");
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setItems([]);
  };

  const cartCount = items.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, loading, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
