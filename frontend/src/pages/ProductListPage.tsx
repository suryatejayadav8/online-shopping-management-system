import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, Search } from 'lucide-react';
import { catalogApi, extractErrorMessage } from '../services/api';
import type { Category, ProductPage } from '../types';
import { ProductGrid } from '../components/ProductGrid';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [pageData, setPageData] = useState<ProductPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const categoryIdParam = searchParams.get('categoryId');
  const categoryKeywordParam = searchParams.get('category');
  const featuredParam = searchParams.get('featured') === 'true';
  const queryParam = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const pageParam = Number(searchParams.get('page') || '0');

  useEffect(() => {
    catalogApi.listCategories().then(setCategories).catch(() => {});
  }, []);

  const resolvedCategoryId = useMemo(() => {
    if (categoryIdParam) return Number(categoryIdParam);
    if (categoryKeywordParam && categories.length > 0) {
      const needle = categoryKeywordParam.toLowerCase();
      const match = categories.find((c) => c.name.toLowerCase().includes(needle));
      if (match) return match.id;
    }
    return undefined;
  }, [categories, categoryIdParam, categoryKeywordParam]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    catalogApi
      .listProducts({
        categoryId: resolvedCategoryId,
        featured: featuredParam || undefined,
        minPrice: minPriceParam ? Number(minPriceParam) : undefined,
        maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
        q: queryParam || undefined,
        sort: sortParam,
        page: pageParam,
        size: 48,
      })
      .then((res) => {
        if (active) setPageData(res);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Unable to load products.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [resolvedCategoryId, featuredParam, queryParam, sortParam, minPriceParam, maxPriceParam, pageParam]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key === 'categoryId') next.delete('category');
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSelectedBrands([]);
    setMinRating(0);
    setInStockOnly(false);
    setSearchParams(new URLSearchParams());
  };

  const availableBrands = useMemo(() => {
    const brands = new Set<string>();
    (pageData?.content ?? []).forEach((p) => {
      if (p.brand) brands.add(p.brand);
    });
    return Array.from(brands).sort();
  }, [pageData]);

  const filteredProducts = useMemo(() => {
    return (pageData?.content ?? []).filter((p) => {
      if (selectedBrands.length > 0 && (!p.brand || !selectedBrands.includes(p.brand))) {
        return false;
      }
      if (minRating > 0 && Number(p.rating) < minRating) {
        return false;
      }
      if (inStockOnly && p.stockQuantity <= 0) {
        return false;
      }
      return true;
    });
  }, [pageData, selectedBrands, minRating, inStockOnly]);

  const activeCategory = categories.find((c) => c.id === resolvedCategoryId);

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
  };

  return (
    <div className="bg-white">
      <div className="border-b border-[#EEE7DF] bg-[#FFF9F3]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">
            {activeCategory ? 'Electronics Category' : featuredParam ? 'Featured Deals' : 'ELECTROHUB Electronics'}
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A] sm:text-4xl">
            {activeCategory ? activeCategory.name : featuredParam ? "Today's Featured Deals" : 'Electronics Catalog'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#777777]">
            {activeCategory?.description ||
              'Filter by category, price range, brand, rating, and availability to find the right tech for your setup.'}
          </p>

          {/* Horizontal Category Navigation Pills */}
          {categories.length > 0 && (
            <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => updateParam('categoryId', null)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  !resolvedCategoryId
                    ? 'border-[#EF8954] bg-[#EF8954] text-white'
                    : 'border-[#EEE7DF] bg-white text-[#172C3A] hover:border-[#EF8954] hover:text-[#EF8954]'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => {
                const active = cat.id === resolvedCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateParam('categoryId', String(cat.id))}
                    className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#EF8954] bg-[#EF8954] text-white'
                        : 'border-[#EEE7DF] bg-white text-[#172C3A] hover:border-[#EF8954] hover:text-[#EF8954]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar Filters */}
          <aside className="w-full shrink-0 space-y-6 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 lg:w-72 lg:self-start">
            <div className="flex items-center justify-between border-b border-[#EEE7DF] pb-3">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-[#172C3A]">
                <SlidersHorizontal className="h-4 w-4 text-[#EF8954]" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#EF8954] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {/* Product Search in Sidebar */}
            <div>
              <label htmlFor="catalog-search-input" className="block text-xs font-bold uppercase tracking-wider text-[#172C3A]">
                Search Keyword
              </label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#777777]" />
                <input
                  id="catalog-search-input"
                  type="search"
                  placeholder="Model, brand, feature..."
                  value={queryParam}
                  onChange={(e) => updateParam('q', e.target.value || null)}
                  className="w-full rounded-xl border border-[#EEE7DF] bg-white py-2 pl-9 pr-3 text-sm text-[#172C3A] placeholder:text-[#777777] focus:border-[#EF8954] focus:outline-none"
                />
              </div>
            </div>

            {/* Category Dropdown */}
            <div>
              <label htmlFor="category-filter-select" className="block text-xs font-bold uppercase tracking-wider text-[#172C3A]">
                Category
              </label>
              <select
                id="category-filter-select"
                aria-label="Filter by category"
                value={resolvedCategoryId ? String(resolvedCategoryId) : ''}
                onChange={(e) => updateParam('categoryId', e.target.value || null)}
                className="mt-2 w-full rounded-xl border border-[#EEE7DF] bg-white px-3 py-2 text-sm text-[#172C3A] focus:border-[#EF8954] focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#172C3A]">
                Price Range (&#8377;)
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Min ₹"
                  aria-label="Minimum price"
                  value={minPriceParam}
                  onChange={(e) => updateParam('minPrice', e.target.value || null)}
                  className="w-full rounded-xl border border-[#EEE7DF] bg-white px-3 py-2 text-sm text-[#172C3A] placeholder:text-[#777777] focus:border-[#EF8954] focus:outline-none"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Max ₹"
                  aria-label="Maximum price"
                  value={maxPriceParam}
                  onChange={(e) => updateParam('maxPrice', e.target.value || null)}
                  className="w-full rounded-xl border border-[#EEE7DF] bg-white px-3 py-2 text-sm text-[#172C3A] placeholder:text-[#777777] focus:border-[#EF8954] focus:outline-none"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.delete('minPrice');
                    next.set('maxPrice', '15000');
                    setSearchParams(next);
                  }}
                  className="rounded-lg border border-[#EEE7DF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#172C3A] hover:border-[#EF8954]"
                >
                  Under &#8377;15k
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.set('minPrice', '15000');
                    next.set('maxPrice', '50000');
                    setSearchParams(next);
                  }}
                  className="rounded-lg border border-[#EEE7DF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#172C3A] hover:border-[#EF8954]"
                >
                  &#8377;15k – &#8377;50k
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.set('minPrice', '50000');
                    next.delete('maxPrice');
                    setSearchParams(next);
                  }}
                  className="rounded-lg border border-[#EEE7DF] bg-white px-2.5 py-1 text-[11px] font-medium text-[#172C3A] hover:border-[#EF8954]"
                >
                  &#8377;50k+
                </button>
              </div>
            </div>

            {/* Brand Filters */}
            {availableBrands.length > 0 && (
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#172C3A]">
                  Brands
                </span>
                <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-1">
                  {availableBrands.map((brand) => (
                    <label key={brand} className="flex cursor-pointer items-center gap-2 text-sm text-[#172C3A]">
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() => toggleBrand(brand)}
                        className="rounded border-[#EEE7DF] accent-[#EF8954]"
                      />
                      <span>{brand}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Rating Filter */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#172C3A]">
                Customer Rating
              </span>
              <div className="mt-2 space-y-1.5 text-sm">
                {[
                  { label: 'All Ratings', val: 0 },
                  { label: '4.5 ★ & above', val: 4.5 },
                  { label: '4.8 ★ & above', val: 4.8 },
                ].map((opt) => (
                  <label key={opt.val} className="flex cursor-pointer items-center gap-2 text-[#172C3A]">
                    <input
                      type="radio"
                      name="ratingFilter"
                      checked={minRating === opt.val}
                      onChange={() => setMinRating(opt.val)}
                      className="accent-[#EF8954]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div className="border-t border-[#EEE7DF] pt-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#172C3A]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#EF8954]"
                />
                <span>In Stock Only</span>
              </label>
            </div>
          </aside>

          {/* Main Product Grid Area */}
          <div className="flex-1">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] px-4 py-3">
              <p className="text-sm font-medium text-[#777777]">
                Showing <strong className="text-[#172C3A]">{filteredProducts.length}</strong> electronics item(s)
              </p>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-products-select" className="text-xs font-semibold text-[#777777]">
                  Sort by:
                </label>
                <select
                  id="sort-products-select"
                  aria-label="Sort products"
                  value={sortParam}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="rounded-xl border border-[#EEE7DF] bg-white px-3 py-1.5 text-sm font-medium text-[#172C3A] focus:border-[#EF8954] focus:outline-none"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {loading ? (
              <LoadingSpinner label="Loading electronics..." />
            ) : error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">{error}</div>
            ) : (
              <>
                <ProductGrid products={filteredProducts} />
                {pageData && pageData.totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={pageData.page === 0}
                      onClick={() => updateParam('page', String(pageData.page - 1))}
                      className="rounded-xl border border-[#EEE7DF] bg-white px-4 py-2 text-sm font-semibold text-[#172C3A] hover:border-[#EF8954] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="px-3 text-sm font-medium text-[#777777]">
                      Page {pageData.page + 1} of {pageData.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={pageData.page + 1 >= pageData.totalPages}
                      onClick={() => updateParam('page', String(pageData.page + 1))}
                      className="rounded-xl border border-[#EEE7DF] bg-white px-4 py-2 text-sm font-semibold text-[#172C3A] hover:border-[#EF8954] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
