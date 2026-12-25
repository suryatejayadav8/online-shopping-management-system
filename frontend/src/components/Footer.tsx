import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold">NovaMart</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Production-grade Online Shopping Management System engineered with React, Spring Boot 3, MySQL 8.4, Email OTP Auth, and automated DevOps CI/CD.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-white">All Products</Link></li>
            <li><Link to="/products?featured=true" className="hover:text-white">Featured Deals</Link></li>
            <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
            <li><Link to="/orders" className="hover:text-white">Track Orders</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Company</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
            <li><Link to="/profile" className="hover:text-white">My Account</Link></li>
            <li><Link to="/addresses" className="hover:text-white">Delivery Addresses</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Security & Support</h4>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Passwordless 6-digit Email OTP</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand-400" />
              <span>Cash on Delivery & Verified Orders</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} NovaMart — Online Shopping Management System by Surya Teja Yadav.
      </div>
    </footer>
  );
}
