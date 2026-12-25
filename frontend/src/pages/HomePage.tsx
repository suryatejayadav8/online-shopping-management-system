import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Sparkles, Clock } from 'lucide-react';
import { catalogApi, extractErrorMessage } from '../services/api';
import type { Category, Product } from '../types';
import { CategoryCard } from '../components/CategoryCard';
import { ProductGrid } from '../components/ProductGrid';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [cats, featPage, newestPage] = await Promise.all([
          catalogApi.listCategories(),
          catalogApi.listProducts({ featured: true, size: 4 }),
          catalogApi.listProducts({ sort: 'newest', size: 8 }),
        ]);
        if (!active) return;
        setCategories(cats);
        setFeatured(featPage.content);
        setNewArrivals(newestPage.content);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load storefront data.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-900 to-indigo-800 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Curated Tech, Fashion & Home Essentials
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Shop smarter with instant Email OTP checkout.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-indigo-100/90">
              Discover handpicked electronics, apparel, books, and workspace gear backed by real-time MySQL inventory, transparent pricing, and reliable Cash on Delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Sign In with Email OTP
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              <ShieldCheck className="h-7 w-7 text-emerald-300" />
              <h2 className="mt-3 text-base font-bold">Passwordless Security</h2>
              <p className="mt-1 text-xs text-indigo-100/80">
                Cryptographic 6-digit email OTP with 5-minute expiry and JWT protection.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              <Truck className="h-7 w-7 text-amber-300" />
              <h2 className="mt-3 text-base font-bold">Free Delivery Over ₹999</h2>
              <p className="mt-1 text-xs text-indigo-100/80">
                Fast dispatch with end-to-end order tracking and Cash on Delivery.
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">Seasonal Spotlight</span>
                  <h2 className="mt-1 text-lg font-bold">Up to 25% OFF on Featured Electronics & Footwear</h2>
                </div>
                <Link
                  to="/products?featured=true"
                  className="shrink-0 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-indigo-50"
                >
                  View Deals
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading storefront catalog..." />
      ) : error ? (
        <div className="mx-auto my-10 max-w-4xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800">
          <p className="font-semibold">{error}</p>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
          {/* Categories */}
          <section aria-labelledby="categories-heading">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 id="categories-heading" className="font-display text-2xl font-extrabold text-slate-900">
                  Shop by Category
                </h2>
                <p className="mt-1 text-sm text-slate-500">Browse curated collections across every department.</p>
              </div>
              <Link to="/products" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                All Products &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {categories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          </section>

          {/* Featured Products */}
          <section aria-labelledby="featured-heading">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 id="featured-heading" className="font-display text-2xl font-extrabold text-slate-900">
                  Featured &amp; Trending Products
                </h2>
                <p className="mt-1 text-sm text-slate-500">Top-rated bestsellers with instant stock availability.</p>
              </div>
              <Link to="/products?featured=true" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                See all featured &rarr;
              </Link>
            </div>
            <ProductGrid products={featured} />
          </section>

          {/* Promotional Strip */}
          <section className="rounded-3xl bg-gradient-to-r from-indigo-600 to-brand-700 p-8 text-white shadow-xl sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-100">
                  <Clock className="h-4 w-4 text-amber-300" />
                  Cash on Delivery Available
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                  Upgrade your workspace &amp; everyday carry today
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-indigo-100">
                  Manage delivery addresses, track orders step-by-step from Placed to Delivered, and cancel eligible orders anytime.
                </p>
              </div>
              <Link
                to="/products"
                className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow hover:bg-indigo-50"
              >
                Start Shopping
              </Link>
            </div>
          </section>

          {/* New Arrivals */}
          <section aria-labelledby="arrivals-heading">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 id="arrivals-heading" className="font-display text-2xl font-extrabold text-slate-900">
                  New Arrivals
                </h2>
                <p className="mt-1 text-sm text-slate-500">Freshly stocked products across all categories.</p>
              </div>
              <Link to="/products?sort=newest" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                Browse catalog &rarr;
              </Link>
            </div>
            <ProductGrid products={newArrivals} />
          </section>
        </div>
      )}
    </div>
  );
}
