"use client";
import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";
import useAuthStore from "@/store/useAuthStore";
import useCartStore from "@/store/useCartStore";
import { useRouter } from "next/navigation";

export default function ProductCard({ product }) {
  const { user } = useAuthStore();
  const { addToCart } = useCartStore();
  const router = useRouter();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth/login");
      return;
    }
    await addToCart(product._id, 1);
  };

  const formatPrice = (p) =>
    new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(p);

  return (
    <Link href={`/products/${product._id}`} className="card group block overflow-hidden">
      {/* Image */}
      <div className="aspect-square bg-gray-50 overflow-hidden relative">
        <img
          src={product.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop";
          }}
        />
        {product.countInStock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-navy text-xs font-bold px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
        {product.countInStock > 0 && product.countInStock <= 5 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
            Only {product.countInStock} left
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-xs text-brand font-semibold uppercase tracking-wide mb-1">
          {product.category}
        </p>
        <h3 className="text-sm font-semibold text-navy line-clamp-2 leading-snug mb-2">
          {product.name}
        </h3>

        {/* Rating */}
        {product.numReviews > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={11}
                  className={s <= Math.round(product.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500">({product.numReviews})</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto">
          <span className="font-display font-bold text-navy text-base">
            {formatPrice(product.price)}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={product.countInStock === 0}
            className="p-2 rounded-full bg-brand-light hover:bg-brand hover:text-white text-brand transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
}