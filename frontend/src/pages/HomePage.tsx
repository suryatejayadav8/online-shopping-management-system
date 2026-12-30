import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, RotateCcw, ShieldCheck, Headphones, ArrowRight } from 'lucide-react';
import { catalogApi, extractErrorMessage } from '../services/api';
import type { Category, Product } from '../types';
import { CategoryCard } from '../components/CategoryCard';
import { ProductGrid } from '../components/ProductGrid';
import { LoadingSpinner } from '../components/LoadingSpinner';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=80';

function SectionHeader({
  title,
  subtitle,
  linkTo,
  linkLabel = 'View All Products →',
}: {
  title: string;
  subtitle: string;
  linkTo: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#172C3A] sm:text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-[#777777]">{subtitle}</p>
      </div>
      <Link to={linkTo} className="text-sm font-semibold text-[#EF8954] transition hover:text-[#E2743D]">
        {linkLabel}
      </Link>
    </div>
  );
}

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [cats, productsPage] = await Promise.all([
          catalogApi.listCategories(),
          catalogApi.listProducts({ sort: 'newest', size: 48 }),
        ]);
        if (!active) return;
        setCategories(cats);
        setAllProducts(productsPage.content);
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

  const sections = useMemo(() => {
    const featured = allProducts.filter((p) => p.featured).slice(0, 4);
    const bestSellers = [...allProducts]
      .sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating)
      .slice(0, 4);
    const latestArrivals = allProducts.slice(0, 4);
    const smartphones = allProducts
      .filter((p) => /mobile|smartphone|tablet/i.test(p.categoryName))
      .slice(0, 4);
    const laptops = allProducts
      .filter((p) => /laptop|computer/i.test(p.categoryName))
      .slice(0, 4);
    const audioWearables = allProducts
      .filter((p) => /headphone|speaker|audio|smartwatch/i.test(p.categoryName))
      .slice(0, 4);
    const bestDeals = [...allProducts]
      .filter((p) => p.discountPercentage > 0)
      .sort((a, b) => b.discountPercentage - a.discountPercentage)
      .slice(0, 4);
    const recommended = allProducts
      .filter((p) => /camera|gaming|television|charger|network/i.test(p.categoryName))
      .slice(0, 4);

    return {
      featured,
      bestSellers,
      latestArrivals,
      smartphones,
      laptops,
      audioWearables,
      bestDeals,
      recommended,
    };
  }, [allProducts]);

  return (
    <div className="bg-white text-[#172C3A]">
      {/* Hero Banner + Overlapping Shopping Benefits Card */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-[#EEE7DF] bg-[#FFF9F3] shadow-soft">
          <img
            src={HERO_IMAGE}
            alt="Premium smartphones, laptops, headphones, and connected electronics workspace"
            className="h-[430px] w-full object-cover object-left sm:h-[470px] lg:h-[510px]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#172C3A]/35 via-[#FFF9F3]/85 to-[#FFF9F3]/95"
          />

          <div className="absolute inset-0 flex items-center justify-end px-6 py-10 sm:px-12 lg:px-16">
            <div className="max-w-lg rounded-3xl bg-white/90 p-6 shadow-card backdrop-blur-md lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
              <p className="font-display text-base italic font-medium text-[#EF8954] sm:text-lg">
                New Electronics Collection
              </p>
              <h1 className="mt-2 font-display text-4xl font-bold leading-[1.08] text-[#172C3A] sm:text-5xl lg:text-[54px]">
                Upgrade Your Everyday
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#172C3A]/85 sm:text-base">
                Discover the latest technology, smarter devices and amazing deals.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#172C3A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#EF8954]"
                >
                  <span>Shop Electronics</span>
                </Link>
                <Link
                  to="/products?featured=true"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#EEE7DF] bg-white px-6 py-3 text-sm font-semibold text-[#172C3A] shadow-sm transition hover:border-[#EF8954] hover:text-[#EF8954]"
                >
                  <span>Explore Latest Deals</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Floating White Benefits Strip */}
        <div className="relative z-10 mx-2 -mt-10 rounded-2xl border border-[#EEE7DF] bg-white px-6 py-5 shadow-soft sm:mx-8 lg:mx-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-3.5">
              <Truck className="h-6 w-6 shrink-0 stroke-[1.75] text-[#172C3A]" />
              <div>
                <p className="text-sm font-bold text-[#172C3A]">Free Shipping</p>
                <p className="text-xs text-[#777777]">On orders above &#8377;999</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <RotateCcw className="h-6 w-6 shrink-0 stroke-[1.75] text-[#172C3A]" />
              <div>
                <p className="text-sm font-bold text-[#172C3A]">Easy Returns</p>
                <p className="text-xs text-[#777777]">7-day return policy</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <ShieldCheck className="h-6 w-6 shrink-0 stroke-[1.75] text-[#172C3A]" />
              <div>
                <p className="text-sm font-bold text-[#172C3A]">Secure Payments</p>
                <p className="text-xs text-[#777777]">100% secure checkout</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <Headphones className="h-6 w-6 shrink-0 stroke-[1.75] text-[#172C3A]" />
              <div>
                <p className="text-sm font-bold text-[#172C3A]">24/7 Support</p>
                <p className="text-xs text-[#777777]">We&apos;re here to help</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading ELECTROHUB electronics catalog..." />
      ) : error ? (
        <div className="mx-auto my-12 max-w-4xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
          <p className="font-semibold">{error}</p>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
          {/* Shop by Category */}
          <section aria-labelledby="categories-heading">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 id="categories-heading" className="font-display text-2xl font-bold text-[#172C3A] sm:text-3xl">
                  Shop by Category
                </h2>
                <span className="hidden h-px w-10 bg-[#EEE7DF] sm:inline-block" />
              </div>
              <Link to="/products" className="text-sm font-semibold text-[#EF8954] transition hover:text-[#E2743D]">
                View All Categories &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          </section>

          {/* Featured Electronics */}
          {sections.featured.length > 0 && (
            <section aria-labelledby="featured-heading">
              <SectionHeader
                title="Featured Electronics"
                subtitle="Curated flagship tech picked for daily performance and value."
                linkTo="/products?featured=true"
                linkLabel="See Featured Deals →"
              />
              <ProductGrid products={sections.featured} />
            </section>
          )}

          {/* Today's Best Deals Warm Cream Showcase */}
          {sections.bestDeals.length > 0 && (
            <section className="rounded-[28px] border border-[#EEE7DF] bg-[#FFF9F3] p-6 sm:p-10">
              <SectionHeader
                title="Today's Best Deals"
                subtitle="Top limited-time savings across smartphones, audio, OLED TVs, and accessories."
                linkTo="/products?featured=true"
                linkLabel="Shop All Deals →"
              />
              <ProductGrid products={sections.bestDeals} />
            </section>
          )}

          {/* Best Sellers */}
          {sections.bestSellers.length > 0 && (
            <section>
              <SectionHeader
                title="Best Sellers"
                subtitle="Most-reviewed electronics trusted by ELECTROHUB shoppers."
                linkTo="/products?sort=rating"
                linkLabel="Top Rated →"
              />
              <ProductGrid products={sections.bestSellers} />
            </section>
          )}

          {/* Latest Arrivals */}
          {sections.latestArrivals.length > 0 && (
            <section>
              <SectionHeader
                title="Latest Arrivals"
                subtitle="Freshly stocked gadgets and next-gen hardware ready to ship."
                linkTo="/products?sort=newest"
              />
              <ProductGrid products={sections.latestArrivals} />
            </section>
          )}

          {/* Trending Smartphones */}
          {sections.smartphones.length > 0 && (
            <section>
              <SectionHeader
                title="Trending Smartphones & Tablets"
                subtitle="5G flagships, pro cameras, and ultra-portable tablets."
                linkTo="/products?category=Mobiles"
                linkLabel="Browse Mobiles →"
              />
              <ProductGrid products={sections.smartphones} />
            </section>
          )}

          {/* Top Laptops */}
          {sections.laptops.length > 0 && (
            <section>
              <SectionHeader
                title="Top Laptops & Desk Gear"
                subtitle="Creator ultrabooks, OLED powerhouses, and precision input devices."
                linkTo="/products?category=Laptops"
                linkLabel="Browse Laptops →"
              />
              <ProductGrid products={sections.laptops} />
            </section>
          )}

          {/* Audio & Accessories */}
          {sections.audioWearables.length > 0 && (
            <section>
              <SectionHeader
                title="Audio & Accessories"
                subtitle="Noise-cancelling headphones, speakers, and AMOLED smartwatches."
                linkTo="/products?category=Headphones"
                linkLabel="Browse Audio →"
              />
              <ProductGrid products={sections.audioWearables} />
            </section>
          )}

          {/* Warm Peach Promotional Callout */}
          <section className="rounded-[28px] border border-[#EEE7DF] bg-gradient-to-r from-[#FFF9F3] via-[#F8E5D6]/60 to-[#FFF9F3] p-8 sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <span className="inline-block rounded-full bg-[#F8E5D6] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#172C3A]">
                  Passwordless OTP Checkout
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold text-[#172C3A] sm:text-3xl">
                  Fast, verified Cash on Delivery on every device
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#777777]">
                  Track your electronics order step-by-step from Placed to Delivered with instant inventory protection in MySQL 8.4.
                </p>
              </div>
              <Link
                to="/products"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#EF8954] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E2743D]"
              >
                <span>Start Shopping</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          {/* Recommended For You */}
          {sections.recommended.length > 0 && (
            <section>
              <SectionHeader
                title="Recommended For You"
                subtitle="Smart TVs, mirrorless cameras, gaming controllers, chargers, and Wi-Fi 6E gear."
                linkTo="/products"
              />
              <ProductGrid products={sections.recommended} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
