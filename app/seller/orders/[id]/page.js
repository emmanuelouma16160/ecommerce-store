"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Package, MapPin, Phone } from "lucide-react";
import api from "@/lib/api";
import useAuthStore from "@/store/useAuthStore";
import toast from "react-hot-toast";

const VALID_TRANSITIONS = {
  pending: ["cancelled"],
  paid: ["dispatched", "cancelled"],
  dispatched: ["delivered"],
  delivered: [],
  cancelled: [],
};

export default function SellerOrderPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const formatPrice = (p) =>
    new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(p);

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch {
        toast.error("Order not found");
        router.push("/seller");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, user]);

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status: newStatus });
      setOrder(data);
      toast.success(`Order marked as ${newStatus}`);
    } catch {
      toast.error("Could not update order status");
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const nextStatuses = VALID_TRANSITIONS[order.status] || [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-navy mb-6 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-xl text-navy">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(order.createdAt).toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" })}
            {" · "}{order.buyer?.name} ({order.buyer?.email})
          </p>
        </div>
        <span className={`text-sm font-bold px-3 py-1.5 rounded-full capitalize ${
          order.status === "delivered" ? "bg-green-100 text-green-700" :
          order.status === "cancelled" ? "bg-red-100 text-red-700" :
          order.status === "paid" ? "bg-blue-100 text-blue-700" :
          order.status === "dispatched" ? "bg-purple-100 text-purple-700" :
          "bg-yellow-100 text-yellow-700"
        }`}>
          {order.status}
        </span>
      </div>

      {/* Status actions */}
      {nextStatuses.length > 0 && (
        <div className="card p-5 mb-6">
          <p className="text-sm font-semibold text-navy mb-3">Update Order Status</p>
          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((status) => (
              <button
                key={status}
                onClick={() => handleStatusUpdate(status)}
                disabled={updating}
                className={`text-sm font-semibold px-4 py-2 rounded-full capitalize transition-colors disabled:opacity-50 ${
                  status === "cancelled"
                    ? "bg-red-100 text-red-700 hover:bg-red-200"
                    : status === "dispatched"
                    ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                    : "bg-green-100 text-green-700 hover:bg-green-200"
                }`}
              >
                {updating ? "..." : `Mark as ${status}`}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <MapPin size={16} className="text-brand" />
            <h3 className="font-semibold text-navy text-sm">Shipping Address</h3>
          </div>
          <div className="text-sm text-gray-600 space-y-1">
            <p className="font-medium text-navy">{order.shippingAddress?.fullName}</p>
            <p>{order.shippingAddress?.address}</p>
            <p>{order.shippingAddress?.city}</p>
            <div className="flex items-center gap-1 mt-2">
              <Phone size={12} className="text-brand" />
              <span>{order.shippingAddress?.phone}</span>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">📱</span>
            <h3 className="font-semibold text-navy text-sm">Payment</h3>
          </div>
          <div className="text-sm text-gray-600 space-y-1">
            <div className="flex justify-between">
              <span>Status</span>
              <span className={`font-semibold ${order.isPaid ? "text-green-600" : "text-yellow-600"}`}>
                {order.isPaid ? "Paid" : "Unpaid"}
              </span>
            </div>
            {order.mpesaReceiptNumber && (
              <div className="flex justify-between">
                <span>M-Pesa Receipt</span>
                <span className="font-mono text-xs">{order.mpesaReceiptNumber}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-navy border-t border-gray-100 pt-2 mt-2">
              <span>Total</span>
              <span>{formatPrice(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-navy mb-4">Items ({order.items?.length})</h3>
        <div className="space-y-4">
          {order.items?.map((item, i) => (
            <div key={i} className="flex items-center gap-4">
              <img
                src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"}
                alt={item.name}
                className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"; }}
              />
              <div className="flex-1">
                <p className="font-medium text-navy text-sm">{item.name}</p>
                <p className="text-xs text-gray-500">×{item.quantity} at {formatPrice(item.price)}</p>
              </div>
              <p className="font-bold text-navy text-sm">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}