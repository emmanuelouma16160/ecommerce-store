"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Package, ShoppingBag, Star, TrendingUp, Plus, Eye, ChevronRight, AlertCircle
} from "lucide-react";
import api from "@/lib/api";
import useAuthStore from "@/store/useAuthStore";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-700",
  paid: "bg-blue-100 text-blue-700",
  dispatched: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function SellerDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatPrice = (p) =>
    new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(p);

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    if (user.role === "buyer") { router.push("/"); return; }
    const fetchAll = async () => {
      try {
        const [productsRes, ordersRes, reviewsRes] = await Promise.all([
          api.get("/products/seller/myproducts"),
          api.get("/orders"),
          api.get("/reviews/seller"),
        ]);
        setProducts(productsRes.data);
        setOrders(ordersRes.data);
        setReviews(reviewsRes.data);
      } catch {
        // partial data ok
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user]);

  if (!user || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalRevenue = orders.filter((o) => o.isPaid).reduce((acc, o) => acc + o.totalPrice, 0);
  const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "paid").length;
  const avgRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "—";

  const stats = [
    { label: "Total Products", value: products.length, icon: <Package size={22} />, color: "bg-blue-50 text-blue-600" },
    { label: "Total Orders", value: orders.length, icon: <ShoppingBag size={22} />, color: "bg-purple-50 text-purple-600" },
    { label: "Revenue (Paid)", value: formatPrice(totalRevenue), icon: <TrendingUp size={22} />, color: "bg-green-50 text-green-600" },
    { label: "Avg Rating", value: avgRating, icon: <Star size={22} />, color: "bg-yellow-50 text-yellow-600" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-navy">Seller Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {user.name?.split(" ")[0]}!</p>
        </div>
        <Link href="/seller/products/new" className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
              {s.icon}
            </div>
            <p className="font-display font-bold text-xl text-navy">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy">Recent Orders</h2>
            {pendingOrders > 0 && (
              <span className="flex items-center gap-1 text-xs text-yellow-700 bg-yellow-100 px-2 py-1 rounded-full font-medium">
                <AlertCircle size={11} /> {pendingOrders} pending
              </span>
            )}
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 6).map((order) => (
                <Link
                  key={order._id}
                  href={`/seller/orders/${order._id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy">#{order._id.slice(-6).toUpperCase()}</p>
                    <p className="text-xs text-gray-500">{order.buyer?.name} · {order.items?.length} items</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-sm font-bold text-navy">{formatPrice(order.totalPrice)}</p>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[order.status] || ""}`}>
                        {order.status}
                      </span>
                    </div>
                    <ChevronRight size={14} className="text-gray-300 group-hover:text-brand" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* My Products */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy">My Products</h2>
            <Link href="/seller/products" className="text-xs text-brand font-semibold hover:underline">
              Manage All
            </Link>
          </div>
          {products.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-gray-400 mb-3">No products yet</p>
              <Link href="/seller/products/new" className="btn-primary text-sm">Add First Product</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {products.slice(0, 5).map((p) => (
                <div key={p._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 group">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-navy truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">{formatPrice(p.price)} · {p.countInStock} in stock</p>
                  </div>
                  <Link href={`/seller/products/${p._id}/edit`} className="text-xs text-brand opacity-0 group-hover:opacity-100 font-semibold transition-opacity">
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Reviews */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-display font-semibold text-navy mb-4">Recent Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No reviews yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {reviews.slice(0, 4).map((r) => (
                <div key={r._id} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex">
                      {[1,2,3,4,5].map((s) => (
                        <span key={s} className={`text-sm ${s <= r.rating ? "text-yellow-400" : "text-gray-200"}`}>★</span>
                      ))}
                    </div>
                    <span className="text-xs text-gray-400">{r.buyer?.name}</span>
                  </div>
                  <p className="text-xs text-navy font-medium mb-1">{r.product?.name}</p>
                  <p className="text-xs text-gray-600 line-clamp-2">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}