"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Package, MapPin, Phone, CheckCircle, Clock, Truck, XCircle } from "lucide-react";
import api from "@/lib/api";
import useAuthStore from "@/store/useAuthStore";
import toast from "react-hot-toast";

const STATUS_STEPS = ["pending", "paid", "dispatched", "delivered"];

const STATUS_ICONS = {
  pending: <Clock size={18} />,
  paid: <CheckCircle size={18} />,
  dispatched: <Truck size={18} />,
  delivered: <Package size={18} />,
  cancelled: <XCircle size={18} />,
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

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
        router.push("/orders");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, user]);

  if (!user || loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) return null;

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-navy mb-6 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Orders
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-xl text-navy">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Placed on {new Date(order.createdAt).toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" })}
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

      {/* Progress tracker */}
      {order.status !== "cancelled" && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0" />
            <div
              className="absolute top-5 left-0 h-0.5 bg-brand z-0 transition-all duration-500"
              style={{ width: currentStep >= 0 ? `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%` : "0%" }}
            />
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex flex-col items-center z-10 gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  i <= currentStep ? "bg-brand text-white shadow-md" : "bg-gray-100 text-gray-400"
                }`}>
                  {STATUS_ICONS[step]}
                </div>
                <span className={`text-xs font-medium capitalize ${i <= currentStep ? "text-navy" : "text-gray-400"}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Shipping address */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <MapPin size={16} className="text-brand" />
            <h3 className="font-display font-semibold text-navy text-sm">Shipping Address</h3>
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

        {/* Payment info */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">📱</span>
            <h3 className="font-display font-semibold text-navy text-sm">Payment</h3>
          </div>
          <div className="text-sm text-gray-600 space-y-1">
            <div className="flex justify-between">
              <span>Method</span><span className="font-medium text-navy">M-Pesa</span>
            </div>
            <div className="flex justify-between">
              <span>Status</span>
              <span className={`font-semibold ${order.isPaid ? "text-green-600" : "text-yellow-600"}`}>
                {order.isPaid ? "Paid" : "Pending"}
              </span>
            </div>
            {order.mpesaReceiptNumber && (
              <div className="flex justify-between">
                <span>Receipt</span>
                <span className="font-mono text-xs text-navy">{order.mpesaReceiptNumber}</span>
              </div>
            )}
            {order.paidAt && (
              <div className="flex justify-between">
                <span>Paid at</span>
                <span className="font-medium text-navy text-xs">
                  {new Date(order.paidAt).toLocaleDateString("en-KE")}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order items */}
      <div className="card p-6 mb-6">
        <h3 className="font-display font-semibold text-navy mb-4">Items Ordered</h3>
        <div className="space-y-4">
          {order.items?.map((item, i) => (
            <div key={i} className="flex items-center gap-4">
              <img
                src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"}
                alt={item.name}
                className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"; }}
              />
              <div className="flex-1">
                <p className="font-medium text-navy text-sm">{item.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity} × {formatPrice(item.price)}</p>
              </div>
              <p className="font-bold text-navy">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between text-base font-bold text-navy">
          <span>Total Paid</span>
          <span>{formatPrice(order.totalPrice)}</span>
        </div>
      </div>
    </div>
  );
}