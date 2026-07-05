import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-navy text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <span className="font-display text-2xl font-bold">
              <span className="text-brand">swift</span>.shop
            </span>
            <p className="mt-3 text-sm text-gray-400 leading-relaxed">
              Your trusted online store for quality products. Fast delivery across Kenya with M-Pesa payments.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-gray-400 mb-4">
              Shop
            </h4>
            <ul className="space-y-2 text-sm text-gray-300">
              {["Electronics", "Fashion", "Gaming", "Books", "Home & Living"].map((c) => (
                <li key={c}>
                  <Link href={`/products?category=${encodeURIComponent(c)}`} className="hover:text-brand transition-colors">
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-gray-400 mb-4">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/auth/login" className="hover:text-brand transition-colors">Login</Link></li>
              <li><Link href="/auth/register" className="hover:text-brand transition-colors">Register</Link></li>
              <li><Link href="/orders" className="hover:text-brand transition-colors">My Orders</Link></li>
              <li><Link href="/cart" className="hover:text-brand transition-colors">My Cart</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-gray-400 mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-center gap-2">
                <MapPin size={14} className="text-brand flex-shrink-0" /> Nairobi, Kenya
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-brand flex-shrink-0" /> +254 700 000 000
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-brand flex-shrink-0" /> support@swiftshop.co.ke
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} SwiftShop Kenya. All rights reserved.</p>
          <p>Payments secured by M-Pesa Daraja</p>
        </div>
      </div>
    </footer>
  );
}