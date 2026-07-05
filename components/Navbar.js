"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  User,
  Search,
  Menu,
  X,
  ChevronDown,
  Package,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import useAuthStore from "@/store/useAuthStore";
import useCartStore from "@/store/useCartStore";

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const getItemCount = useCartStore((s) => s.getItemCount);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const itemCount = getItemCount();

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    router.push("/");
  };

  const categories = [
    "Electronics", "Fashion", "Gaming", "Books",
    "Health", "Home", "Sports", "Beauty",
  ];

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 h-16">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span className="font-display text-2xl font-bold">
              <span style={{ color: "#FF6B35" }}>swift</span>
              <span style={{ color: "#1A2B2B" }}>.shop</span>
            </span>
          </Link>

          {/* Categories dropdown */}
          <div className="hidden md:flex items-center gap-1 text-navy cursor-pointer group relative">
            <Menu size={18} />
            <span className="text-sm font-medium">Categories</span>
            <ChevronDown size={14} />
            {/* Dropdown */}
            <div className="absolute top-full left-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-50">
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`/products?category=${encodeURIComponent(cat)}`}
                  className="block px-4 py-2.5 text-sm text-navy hover:bg-mint-light hover:text-navy font-medium transition-colors first:rounded-t-xl last:rounded-b-xl"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="flex-1 hidden md:flex items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-2 gap-2 focus-within:border-brand focus-within:bg-white transition-colors"
          >
            <Search size={18} className="text-brand flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="flex-1 bg-transparent text-sm text-navy placeholder-gray-400 outline-none"
            />
          </form>

          {/* Right icons */}
          <div className="flex items-center gap-3 ml-auto md:ml-0">
            {/* Cart */}
            <Link
              href="/cart"
              className="relative p-2 rounded-full hover:bg-mint-light transition-colors"
            >
              <ShoppingCart size={22} className="text-navy" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>

            {/* User menu */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-mint-light transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-brand flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden md:inline text-sm font-medium text-navy">
                    {user.name?.split(" ")[0]}
                  </span>
                  <ChevronDown size={14} className="text-navy hidden md:block" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 z-50 py-1">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-navy">{user.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                    </div>
                    <Link
                      href="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-navy hover:bg-mint-light transition-colors"
                    >
                      <Package size={15} /> My Orders
                    </Link>
                    {(user.role === "seller" || user.role === "admin") && (
                      <Link
                        href="/seller"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-navy hover:bg-mint-light transition-colors"
                      >
                        <LayoutDashboard size={15} /> Seller Dashboard
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={15} /> Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login" className="btn-outline text-sm hidden md:block">
                  Log In
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-full hover:bg-mint-light"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4">
          <form onSubmit={handleSearch} className="flex items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-2 gap-2 mt-3">
            <Search size={16} className="text-brand" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="flex-1 bg-transparent text-sm outline-none text-navy placeholder-gray-400"
            />
          </form>
          <div className="mt-3 grid grid-cols-2 gap-1">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/products?category=${encodeURIComponent(cat)}`}
                onClick={() => setMenuOpen(false)}
                className="text-sm text-navy px-3 py-2 rounded-lg hover:bg-mint-light font-medium"
              >
                {cat}
              </Link>
            ))}
          </div>
          {!user && (
            <div className="mt-3 flex gap-2">
              <Link href="/auth/login" className="btn-outline text-sm flex-1 text-center" onClick={() => setMenuOpen(false)}>
                Log In
              </Link>
              <Link href="/auth/register" className="btn-primary text-sm flex-1 text-center" onClick={() => setMenuOpen(false)}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}