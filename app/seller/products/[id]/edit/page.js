"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import api from "@/lib/api";
import useAuthStore from "@/store/useAuthStore";
import toast from "react-hot-toast";

const CATEGORIES = ["Electronics", "Fashion", "Gaming", "Books", "Health", "Home", "Sports", "Beauty"];

export default function EditProductPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", description: "", price: "", category: "", image: "", countInStock: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setForm({
          name: data.name,
          description: data.description,
          price: data.price,
          category: data.category,
          image: data.image,
          countInStock: data.countInStock,
        });
      } catch {
        toast.error("Product not found");
        router.push("/seller/products");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/products/${id}`, {
        ...form,
        price: Number(form.price),
        countInStock: Number(form.countInStock),
      });
      toast.success("Product updated!");
      router.push("/seller/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update product");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-navy mb-6 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
      </button>
      <h1 className="font-display font-bold text-2xl text-navy mb-6">Edit Product</h1>

      <form onSubmit={handleSubmit} className="card p-8 space-y-5">
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-2">Product Name *</label>
          <input name="name" value={form.name} onChange={handleChange} required
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy" />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-2">Description *</label>
          <textarea name="description" value={form.description} onChange={handleChange} required rows={4}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy resize-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-2">Price (KES) *</label>
            <input name="price" type="number" min="0" value={form.price} onChange={handleChange} required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-2">Stock Qty *</label>
            <input name="countInStock" type="number" min="0" value={form.countInStock} onChange={handleChange} required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-2">Category *</label>
          <select name="category" value={form.category} onChange={handleChange} required
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy bg-white cursor-pointer">
            <option value="">Select a category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-2">Image URL</label>
          <input name="image" value={form.image} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand text-navy" />
          {form.image && (
            <div className="mt-3 w-24 h-24 rounded-xl overflow-hidden border border-gray-100">
              <img src={form.image} alt="Preview" className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = "none"; }} />
            </div>
          )}
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()} className="btn-outline flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}