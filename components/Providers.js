"use client";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import useAuthStore from "@/store/useAuthStore";
import useCartStore from "@/store/useCartStore";

export default function Providers({ children }) {
  const initialize = useAuthStore((s) => s.initialize);
  const user = useAuthStore((s) => s.user);
  const fetchCart = useCartStore((s) => s.fetchCart);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (user) fetchCart();
  }, [user, fetchCart]);

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#1A2B2B",
            color: "#fff",
            borderRadius: "12px",
            fontSize: "14px",
          },
          success: {
            iconTheme: { primary: "#FF6B35", secondary: "#fff" },
          },
        }}
      />
    </>
  );
}