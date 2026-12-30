import { Link } from 'react-router-dom';
import { Sun, ShieldCheck, Truck, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#EEE7DF] bg-[#FFF9F3] text-[#777777]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5 text-[#172C3A]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F8E5D6] bg-white text-[#EF8954]">
              <Sun className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold tracking-wider">ELECTROHUB</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#777777]">
            Curated electronics storefront powered by React, Spring Boot 3, MySQL 8.4, Email OTP Auth, and automated DevOps CI/CD.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#172C3A]">Electronics</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/products?category=Mobiles" className="transition hover:text-[#EF8954]">Smartphones</Link></li>
            <li><Link to="/products?category=Laptops" className="transition hover:text-[#EF8954]">Laptops &amp; Computers</Link></li>
            <li><Link to="/products?category=Headphones" className="transition hover:text-[#EF8954]">Headphones &amp; Audio</Link></li>
            <li><Link to="/products?featured=true" className="transition hover:text-[#EF8954]">Today&apos;s Best Deals</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#172C3A]">Customer Care</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/orders" className="transition hover:text-[#EF8954]">Track Your Order</Link></li>
            <li><Link to="/wishlist" className="transition hover:text-[#EF8954]">Saved Wishlist</Link></li>
            <li><Link to="/addresses" className="transition hover:text-[#EF8954]">Delivery Addresses</Link></li>
            <li><Link to="/about" className="transition hover:text-[#EF8954]">About ELECTROHUB</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#172C3A]">Trust &amp; Support</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#EF8954]" />
              <span>6-Digit Email OTP Security</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-[#EF8954]" />
              <span>Free Delivery Above &#8377;999</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#EF8954]" />
              <Link to="/contact" className="font-semibold text-[#EF8954] hover:underline">
                Contact Support &rarr;
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#EEE7DF] bg-white py-5 text-center text-xs text-[#777777]">
        &copy; {new Date().getFullYear()} ELECTROHUB — Full-Stack Electronics E-Commerce Application by Surya Teja Yadav.
      </div>
    </footer>
  );
}
