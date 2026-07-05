"use client";
import { create } from "zustand";
import api from "@/lib/api";
import toast from "react-hot-toast";

const useCartStore = create((set, get) => ({
  cart: { items: [] },
  isLoading: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get("/cart");
      set({ cart: data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  addToCart: async (productId, quantity = 1) => {
    try {
      const { data } = await api.post("/cart", { productId, quantity });
      set({ cart: data });
      toast.success("Added to cart");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add to cart");
    }
  },

  updateQuantity: async (productId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      set({ cart: data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update cart");
    }
  },

  removeItem: async (productId) => {
    try {
      await api.delete(`/cart/${productId}`);
      const { data } = await api.get("/cart");
      set({ cart: data });
      toast.success("Item removed");
    } catch (error) {
      toast.error("Could not remove item");
    }
  },

  clearCart: async () => {
    try {
      await api.delete("/cart/clear");
      set({ cart: { items: [] } });
    } catch (error) {
      // silent
    }
  },

  getItemCount: () => {
    return get().cart.items.reduce((acc, item) => acc + item.quantity, 0);
  },

  getTotal: () => {
    return get().cart.items.reduce(
      (acc, item) => acc + (item.product?.price || 0) * item.quantity,
      0
    );
  },
}));

export default useCartStore;