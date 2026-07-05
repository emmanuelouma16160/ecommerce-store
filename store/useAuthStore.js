"use client";
import { create } from "zustand";
import api from "@/lib/api";
import toast from "react-hot-toast";

const useAuthStore = create((set, get) => ({
  user: null,
  isLoading: false,
  isInitialized: false,

  // Run once on app load to restore session from localStorage
  initialize: () => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("SwiftShop_user");
    if (stored) {
      set({ user: JSON.parse(stored) });
    }
    set({ isInitialized: true });
  },

  register: async ({ name, email, password, role }) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post("/auth/register", {
        name,
        email,
        password,
        role,
      });
      localStorage.setItem("SwiftShop_token", data.token);
      localStorage.setItem(
        "SwiftShop_user",
        JSON.stringify({
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
        })
      );
      set({ user: data, isLoading: false });
      toast.success(`Welcome to SwiftShop, ${data.name}!`);
      return true;
    } catch (error) {
      set({ isLoading: false });
      toast.error(error.response?.data?.message || "Registration failed");
      return false;
    }
  },

  login: async ({ email, password }) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("SwiftShop_token", data.token);
      localStorage.setItem(
        "SwiftShop_user",
        JSON.stringify({
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
        })
      );
      set({ user: data, isLoading: false });
      toast.success(`Welcome back, ${data.name}!`);
      return true;
    } catch (error) {
      set({ isLoading: false });
      toast.error(error.response?.data?.message || "Invalid email or password");
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem("SwiftShop_token");
    localStorage.removeItem("SwiftShop_user");
    set({ user: null });
    toast.success("Logged out");
  },
}));

export default useAuthStore;