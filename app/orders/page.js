"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Package, ChevronRight } from "lucide-react";
import api from "@/lib/api";
import useAuthStore from "@/store/useAuthStore";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-700",
  paid: "bg-blue-100 text-blue-700",
  dispatched: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function OrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatPrice = (p) =>
    new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(p);

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/myorders");
        setOrders(data);
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display font-bold text-2xl text-navy mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-24">
          <Package size={64} className="mx-auto text-gray-200 mb-4" />
          <h2 className="font-display font-bold text-xl text-navy mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-6">Your order history will appear here.</p>
          <Link href="/products" className="btn-primary inline-block">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="card p-5 flex items-center justify-between hover:border-brand transition-colors group block"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-brand-light rounded-xl flex items-center justify-center flex-shrink-0">
                  <Package size={20} className="text-brand" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-mono mb-0.5">#{order._id.slice(-8).toUpperCase()}</p>
                  <p className="font-semibold text-navy text-sm">
                    {order.items?.length} item{order.items?.length !== 1 ? "s" : ""}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(order.createdAt).toLocaleDateString("en-KE", {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-navy">{formatPrice(order.totalPrice)}</p>
                  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mt-1 capitalize ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}>
                    {order.status}
                  </span>
                </div>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-brand transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}