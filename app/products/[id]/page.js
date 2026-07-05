"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Star, ShoppingCart, ArrowLeft, User, Trash2, Package
} from "lucide-react";
import api from "@/lib/api";
import useAuthStore from "@/store/useAuthStore";
import useCartStore from "@/store/useCartStore";
import toast from "react-hot-toast";
import Link from "next/link";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const { addToCart } = useCartStore();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const formatPrice = (p) =>
    new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(p);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, reviewsRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/reviews/product/${id}`),
        ]);
        setProduct(productRes.data);
        setReviews(reviewsRes.data);
      } catch {
        toast.error("Product not found");
        router.push("/products");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { router.push("/auth/login"); return; }
    setAddingToCart(true);
    await addToCart(product._id, quantity);
    setAddingToCart(false);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) { router.push("/auth/login"); return; }
    if (!reviewForm.comment.trim()) { toast.error("Please write a comment"); return; }
    setSubmittingReview(true);
    try {
      const { data } = await api.post("/reviews", {
        product: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      setReviews((prev) => [data, ...prev]);
      setProduct((prev) => ({
        ...prev,
        rating: ((prev.rating * prev.numReviews) + reviewForm.rating) / (prev.numReviews + 1),
        numReviews: prev.numReviews + 1,
      }));
      setReviewForm({ rating: 5, comment: "" });
      toast.success("Review submitted!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      toast.success("Review deleted");
    } catch {
      toast.error("Could not delete review");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  const userAlreadyReviewed = reviews.some((r) => r.buyer?._id === user?._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-navy mb-6 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
      </button>

      {/* Product section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden">
          <img
            src={product.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop"}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop";
            }}
          />
        </div>

        {/* Details */}
        <div>
          <span className="inline-block text-xs font-bold text-brand uppercase tracking-widest bg-brand-light px-3 py-1 rounded-full mb-3">
            {product.category}
          </span>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-navy mb-3 leading-tight">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={16} className={s <= Math.round(product.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"} />
              ))}
            </div>
            <span className="text-sm text-gray-500">{product.rating?.toFixed(1)} ({product.numReviews} reviews)</span>
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

          {/* Price */}
          <div className="text-3xl font-display font-bold text-navy mb-2">
            {formatPrice(product.price)}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            <Package size={15} className={product.countInStock > 0 ? "text-green-500" : "text-red-500"} />
            <span className={`text-sm font-medium ${product.countInStock > 0 ? "text-green-600" : "text-red-500"}`}>
              {product.countInStock > 0 ? `${product.countInStock} in stock` : "Out of stock"}
            </span>
          </div>

          {/* Seller */}
          <p className="text-xs text-gray-400 mb-6">
            Sold by: <span className="font-medium text-navy">{product.seller?.name || "SwiftShop Seller"}</span>
          </p>

          {/* Quantity + Cart */}
          {product.countInStock > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 py-2 text-navy hover:bg-mint-light font-bold text-lg leading-none"
                >−</button>
                <span className="px-4 py-2 text-navy font-semibold min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.countInStock, q + 1))}
                  className="px-4 py-2 text-navy hover:bg-mint-light font-bold text-lg leading-none"
                >+</button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="btn-primary flex items-center gap-2 flex-1 justify-center"
              >
                <ShoppingCart size={18} />
                {addingToCart ? "Adding..." : "Add to Cart"}
              </button>
            </div>
          )}

          <button
            onClick={() => {
              if (!user) { router.push("/auth/login"); return; }
              addToCart(product._id, quantity).then(() => router.push("/cart"));
            }}
            disabled={product.countInStock === 0}
            className="w-full btn-outline font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Buy Now
          </button>
        </div>
      </div>

      {/* ── Reviews ───────────────────────────────────────── */}
      <div className="border-t border-gray-100 pt-10">
        <h2 className="font-display font-bold text-xl text-navy mb-6">
          Customer Reviews ({reviews.length})
        </h2>

        {/* Review form */}
        {user && user.role === "buyer" && !userAlreadyReviewed && (
          <form onSubmit={handleSubmitReview} className="card p-6 mb-8">
            <h3 className="font-display font-semibold text-navy mb-4">Write a Review</h3>
            {/* Star picker */}
            <div className="flex items-center gap-1 mb-4">
              {[1,2,3,4,5].map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setReviewForm((f) => ({ ...f, rating: s }))}
                  className="text-2xl"
                >
                  <Star size={24} className={s <= reviewForm.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300 fill-gray-300"} />
                </button>
              ))}
              <span className="text-sm text-gray-500 ml-2">{reviewForm.rating}/5</span>
            </div>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              rows={4}
              placeholder="Share your experience with this product..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-navy outline-none focus:border-brand resize-none"
              required
            />
            <button type="submit" disabled={submittingReview} className="btn-primary mt-3">
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}

        {/* Reviews list */}
        {reviews.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Star size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No reviews yet. Be the first to review!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-brand rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {review.buyer?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-navy">{review.buyer?.name || "User"}</p>
                      <div className="flex items-center gap-1">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} size={12} className={s <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString("en-KE")}
                    </span>
                    {user?._id === review.buyer?._id && (
                      <button onClick={() => handleDeleteReview(review._id)} className="text-red-400 hover:text-red-600">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-gray-700 mt-3 leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}