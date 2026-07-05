"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Phone, MapPin, Loader } from "lucide-react";
import useCartStore from "@/store/useCartStore";
import useAuthStore from "@/store/useAuthStore";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, getTotal, fetchCart } = useCartStore();
  const { user } = useAuthStore();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    address: "",
    city: "",
    phone: "",
    paymentPhone: "",
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("form"); // form | confirming | success
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    fetchCart();
  }, [user]);

  const items = cart?.items || [];
  const subtotal = getTotal();
  const delivery = subtotal >= 2000 ? 0 : 200;
  const total = subtotal + delivery;

  const formatPrice = (p) =>
    new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(p);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { toast.error("Your cart is empty"); return; }
    if (!form.phone.match(/^(07|01|\+2547|\+2541)\d{8}$|^(254)(7|1)\d{8}$/)) {
      toast.error("Enter a valid Safaricom number (e.g. 0712345678)");
      return;
    }

    setLoading(true);
    setStep("confirming");

    try {
      const { data } = await api.post("/orders", {
        shippingAddress: {
          fullName: form.fullName,
          address: form.address,
          city: form.city,
          phone: form.phone,
        },
        phone: form.paymentPhone || form.phone,
      });

      setOrderId(data.orderId);
      setStep("success");
      toast.success("Order placed! Check your phone for M-Pesa prompt.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Order failed. Please try again.");
      setStep("form");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  // Success state
  if (step === "success") {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="card p-10">
          <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
          <h1 className="font-display font-bold text-2xl text-navy mb-2">Order Placed!</h1>
          <p className="text-gray-500 mb-6">
            Check your phone for an M-Pesa STK push. Complete the payment to confirm your order.
          </p>
          <div className="bg-mint-light rounded-xl p-4 mb-6 text-left">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1">Order ID</p>
            <p className="font-mono text-sm text-navy break-all">{orderId}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => router.push("/orders")} className="btn-primary flex-1">
              View My Orders
            </button>
            <button onClick={() => router.push("/products")} className="btn-outline flex-1">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Confirming state
  if (step === "confirming") {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="card p-10">
          <Loader size={48} className="text-brand mx-auto mb-4 animate-spin" />
          <h2 className="font-display font-bold text-xl text-navy mb-2">Processing Order...</h2>
          <p className="text-gray-500 text-sm">Sending M-Pesa payment request to your phone.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display font-bold text-2xl text-navy mb-6">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Shipping + Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-5">
                <MapPin size={18} className="text-brand" />
                <h2 className="font-display font-semibold text-navy">Shipping Address</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1">Full Name</label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="John Kamau"
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1">Street Address</label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Tom Mboya Street, Building Name, Floor"
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1">City / Town</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Nairobi"
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1">Phone Number</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="0712 345 678"
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy"
                  />
                </div>
              </div>
            </div>

            {/* M-Pesa Payment */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-5">
                <Phone size={18} className="text-brand" />
                <h2 className="font-display font-semibold text-navy">M-Pesa Payment</h2>
              </div>
              <div className="bg-mint-light rounded-xl p-4 mb-4 flex items-start gap-3">
                <span className="text-2xl">📱</span>
                <p className="text-sm text-navy/80">
                  After placing your order, you'll receive an M-Pesa STK push on your Safaricom number. Enter your PIN to complete payment.
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1">
                  M-Pesa Number <span className="normal-case text-gray-400 font-normal">(leave blank to use shipping phone)</span>
                </label>
                <input
                  name="paymentPhone"
                  value={form.paymentPhone}
                  onChange={handleChange}
                  placeholder="0712 345 678"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy"
                />
              </div>
            </div>
          </div>

          {/* Right: Order summary */}
          <div>
            <div className="card p-6 sticky top-24">
              <h2 className="font-display font-semibold text-navy mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm max-h-60 overflow-y-auto pr-1">
                {items.map(({ product, quantity }) => product && (
                  <div key={product._id} className="flex gap-3 items-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"; }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-navy text-xs font-medium truncate">{product.name}</p>
                      <p className="text-gray-500 text-xs">×{quantity}</p>
                    </div>
                    <span className="text-navy font-semibold text-xs flex-shrink-0">
                      {formatPrice(product.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 mt-4 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span><span className="text-navy font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Delivery</span>
                  <span className={delivery === 0 ? "text-green-600 font-medium" : "text-navy font-medium"}>
                    {delivery === 0 ? "Free" : formatPrice(delivery)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base text-navy border-t border-gray-100 pt-2">
                  <span>Total</span><span>{formatPrice(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || items.length === 0}
                className="btn-primary w-full mt-5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><Loader size={16} className="animate-spin" /> Processing...</>
                ) : (
                  <>Place Order — {formatPrice(total)}</>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}