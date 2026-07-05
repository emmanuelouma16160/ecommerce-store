"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Zap, Shield, Truck } from "lucide-react";
import api from "@/lib/api";
import ProductCard from "@/components/ProductCard";

const CATEGORIES = [
  { name: "Electronics", icon: "💻" },
  { name: "Fashion", icon: "👗" },
  { name: "Gaming", icon: "🎮" },
  { name: "Books", icon: "📚" },
  { name: "Health", icon: "💊" },
  { name: "Home", icon: "🏠" },
  { name: "Sports", icon: "⚽" },
  { name: "Beauty", icon: "✨" },
];

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [popular, setPopular] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingPopular, setLoadingPopular] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get("/products");
        // Most popular = highest rated / most reviewed
        const sorted = [...data].sort(
          (a, b) => b.numReviews - a.numReviews || b.rating - a.rating
        );
        setPopular(sorted.slice(0, 8));
        // New arrivals = latest added
        const newest = [...data].reverse().slice(0, 4);
        setNewArrivals(newest);
      } catch {
        // silent
      } finally {
        setLoadingPopular(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #DCEAE2 0%, #A8C9B0 50%, #8BB8A0 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Left text */}
            <div className="flex-1 z-10">
              <p className="text-navy/60 font-medium text-sm uppercase tracking-widest mb-3">
                Welcome to SwiftShop Kenya
              </p>
              <h1 className="font-display font-bold text-4xl md:text-5xl text-navy leading-tight mb-3">
                Shop smarter,
                <br />
                <span className="text-brand">delivered faster.</span>
              </h1>
              <p className="text-navy/70 text-lg mb-8 max-w-md">
                Thousands of products across Kenya. Pay easily with M-Pesa.
              </p>

              {/* Search */}
              <form
                onSubmit={handleSearch}
                className="flex items-center bg-white rounded-full px-5 py-3 gap-3 shadow-lg max-w-md"
              >
                <Search size={20} className="text-brand flex-shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for products..."
                  className="flex-1 bg-transparent text-navy placeholder-gray-400 outline-none text-sm"
                />
                <button
                  type="submit"
                  className="bg-brand text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-brand-dark transition-colors"
                >
                  Search
                </button>
              </form>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-4 mt-8">
                {[
                  { icon: <Truck size={16} />, text: "Free delivery over KES 2,000" },
                  { icon: <Shield size={16} />, text: "Secure M-Pesa payments" },
                  { icon: <Zap size={16} />, text: "Same-day dispatch" },
                ].map((b) => (
                  <div key={b.text} className="flex items-center gap-2 text-navy/80 text-xs font-medium bg-white/50 rounded-full px-3 py-1.5">
                    <span className="text-brand">{b.icon}</span>
                    {b.text}
                  </div>
                ))}
              </div>
            </div>

            {/* Right illustration */}
            <div className="flex-1 flex items-center justify-center">
              <div className="relative w-72 h-72 md:w-96 md:h-96">
                {/* Decorative blobs */}
                <div className="absolute inset-0 rounded-full bg-white/20 blur-3xl" />
                <div className="relative z-10 flex items-center justify-center h-full">
                  <img
                    src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=500&h=500&fit=crop"
                    alt="Shopping"
                    className="w-64 h-64 md:w-80 md:h-80 object-cover rounded-3xl shadow-2xl"
                  />
                </div>
                {/* Floating card */}
                <div className="absolute -bottom-2 -left-4 bg-white rounded-2xl shadow-xl p-3 flex items-center gap-2 z-20">
                  <div className="w-8 h-8 bg-brand-light rounded-full flex items-center justify-center text-brand">🛍️</div>
                  <div>
                    <p className="text-xs text-gray-500">Orders today</p>
                    <p className="text-sm font-bold text-navy">1,240+</p>
                  </div>
                </div>
                <div className="absolute -top-2 -right-4 bg-white rounded-2xl shadow-xl p-3 flex items-center gap-2 z-20">
                  <div className="w-8 h-8 bg-mint rounded-full flex items-center justify-center">⭐</div>
                  <div>
                    <p className="text-xs text-gray-500">Avg rating</p>
                    <p className="text-sm font-bold text-navy">4.8/5</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-xl text-navy">Select Categories</h2>
          <Link href="/products" className="text-sm text-brand font-semibold flex items-center gap-1 hover:gap-2 transition-all">
            Show All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="card flex flex-col items-center gap-2 p-4 hover:border-brand hover:shadow-brand/10 group transition-all"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="text-xs text-center text-navy font-medium leading-tight">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Most Popular ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-xl text-navy">Most Popular</h2>
          <Link href="/products" className="text-sm text-brand font-semibold flex items-center gap-1 hover:gap-2 transition-all">
            Show All <ArrowRight size={14} />
          </Link>
        </div>

        {loadingPopular ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {popular.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* ── New Arrivals ─────────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section className="bg-mint-light/40 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl text-navy">New Arrivals</h2>
              <Link href="/products" className="text-sm text-brand font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                Show All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── M-Pesa Banner ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div
          className="rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6"
          style={{ background: "linear-gradient(135deg, #1A2B2B, #3A4A4A)" }}
        >
          <div>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-white mb-2">
              Pay with M-Pesa
            </h2>
            <p className="text-gray-400 text-sm max-w-md">
              Instant, secure, and convenient. Shop and pay directly from your Safaricom number. No card needed.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-xl">
              <span className="text-3xl">📱</span>
            </div>
            <Link href="/products" className="btn-primary whitespace-nowrap">
              Shop Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}