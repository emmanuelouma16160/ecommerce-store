"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal, Search, X } from "lucide-react";
import api from "@/lib/api";
import ProductCard from "@/components/ProductCard";

const CATEGORIES = ["Electronics", "Fashion", "Gaming", "Books", "Health", "Home", "Sports", "Beauty"];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "");
  const [sort, setSort] = useState("default");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setActiveCategory(searchParams.get("category") || "");
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (activeCategory) params.set("category", activeCategory);
        const { data } = await api.get(`/products?${params.toString()}`);
        setProducts(data);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    const timeout = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timeout);
  }, [search, activeCategory]);

  const sorted = [...products].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
    return 0;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (activeCategory) params.set("category", activeCategory);
    router.push(`/products?${params.toString()}`);
  };

  const handleCategory = (cat) => {
    const next = cat === activeCategory ? "" : cat;
    setActiveCategory(next);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (next) params.set("category", next);
    router.push(`/products?${params.toString()}`);
  };

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("");
    setSort("default");
    router.push("/products");
  };

  const hasFilters = search || activeCategory || sort !== "default";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-navy">
            {activeCategory ? activeCategory : "All Products"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading ? "Loading..." : `${sorted.length} product${sorted.length !== 1 ? "s" : ""} found`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile filter toggle */}
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="md:hidden flex items-center gap-2 btn-outline text-sm"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="text-sm border border-gray-200 rounded-full px-4 py-2 text-navy bg-white outline-none focus:border-brand cursor-pointer"
          >
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest First</option>
          </select>

          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium">
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters */}
        <aside className={`${showFilters ? "block" : "hidden"} md:block w-52 flex-shrink-0`}>
          {/* Search */}
          <form onSubmit={handleSearch} className="mb-5">
            <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full px-3 py-2 gap-2 focus-within:border-brand">
              <Search size={15} className="text-brand" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="flex-1 bg-transparent text-sm outline-none text-navy placeholder-gray-400"
              />
            </div>
          </form>

          {/* Categories */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Categories</p>
            <div className="space-y-1">
              <button
                onClick={() => handleCategory("")}
                className={`w-full text-left text-sm px-3 py-2 rounded-lg font-medium transition-colors ${activeCategory === "" ? "bg-brand text-white" : "text-navy hover:bg-mint-light"}`}
              >
                All Categories
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategory(cat)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg font-medium transition-colors ${activeCategory === cat ? "bg-brand text-white" : "text-navy hover:bg-mint-light"}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="card overflow-hidden animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="font-display font-bold text-xl text-navy mb-2">No products found</h3>
              <p className="text-gray-500 text-sm mb-6">Try a different search term or category.</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {sorted.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-64"><div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}