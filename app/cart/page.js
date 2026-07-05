"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight } from "lucide-react";
import useCartStore from "@/store/useCartStore";
import useAuthStore from "@/store/useAuthStore";

export default function CartPage() {
  const { cart, fetchCart, updateQuantity, removeItem, clearCart, getTotal, isLoading } = useCartStore();
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    fetchCart();
  }, [user]);

  const formatPrice = (p) =>
    new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(p);

  const items = cart?.items || [];
  const total = getTotal();

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <ShoppingCart size={64} className="mx-auto text-gray-200 mb-4" />
        <h2 className="font-display font-bold text-2xl text-navy mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Add some products to get started.</p>
        <Link href="/products" className="btn-primary inline-flex items-center gap-2">
          Browse Products <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-2xl text-navy">My Cart ({items.length} items)</h1>
        <button onClick={() => clearCart()} className="text-sm text-red-400 hover:text-red-600 font-medium">
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(({ product, quantity }) => {
            if (!product) return null;
            return (
              <div key={product._id} className="card p-4 flex gap-4">
                <Link href={`/products/${product._id}`} className="flex-shrink-0">
                  <img
                    src={product.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"}
                    alt={product.name}
                    className="w-24 h-24 object-cover rounded-xl"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"; }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${product._id}`} className="font-semibold text-navy text-sm line-clamp-2 hover:text-brand">
                    {product.name}
                  </Link>
                  <p className="text-brand font-bold mt-1">{formatPrice(product.price)}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {product.countInStock > 0 ? `${product.countInStock} available` : "Out of stock"}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    {/* Qty controls */}
                    <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                      <button
                        onClick={() => updateQuantity(product._id, quantity - 1)}
                        className="px-3 py-1 hover:bg-mint-light text-navy font-bold"
                        disabled={quantity <= 1}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 py-1 text-sm font-semibold text-navy min-w-[2rem] text-center">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product._id, quantity + 1)}
                        className="px-3 py-1 hover:bg-mint-light text-navy font-bold"
                        disabled={quantity >= product.countInStock}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-navy text-sm">{formatPrice(product.price * quantity)}</span>
                      <button onClick={() => removeItem(product._id)} className="text-red-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display font-bold text-navy mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              {items.map(({ product, quantity }) => product && (
                <div key={product._id} className="flex justify-between text-gray-600">
                  <span className="truncate mr-2">{product.name} ×{quantity}</span>
                  <span className="flex-shrink-0 font-medium text-navy">
                    {formatPrice(product.price * quantity)}
                  </span>
                </div>
              ))}
              <div className="border-t border-gray-100 pt-3 flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold text-navy">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span className="text-green-600 font-medium">{total >= 2000 ? "Free" : formatPrice(200)}</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between text-base font-bold text-navy">
                <span>Total</span>
                <span>{formatPrice(total >= 2000 ? total : total + 200)}</span>
              </div>
            </div>
            <button
              onClick={() => router.push("/checkout")}
              className="btn-primary w-full mt-5 flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            <Link href="/products" className="block text-center text-sm text-brand font-medium mt-3 hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}