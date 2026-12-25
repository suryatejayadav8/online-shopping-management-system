import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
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

  const categoryIdParam = searchParams.get('categoryId');
  const featuredParam = searchParams.get('featured') === 'true';
  const sortParam = searchParams.get('sort') || 'newest';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const pageParam = Number(searchParams.get('page') || '0');

  useEffect(() => {
    catalogApi.listCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    catalogApi
      .listProducts({
        categoryId: categoryIdParam ? Number(categoryIdParam) : undefined,
        featured: featuredParam || undefined,
        minPrice: minPriceParam ? Number(minPriceParam) : undefined,
        maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
        sort: sortParam,
        page: pageParam,
        size: 12,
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
  }, [categoryIdParam, featuredParam, sortParam, minPriceParam, maxPriceParam, pageParam]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">Product Catalog</h1>
          <p className="mt-1 text-sm text-slate-500">
            Filter by category or price range, and sort by newest or price.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters:</span>
          </div>

          <select
            aria-label="Filter by category"
            value={categoryIdParam || ''}
            onChange={(e) => updateParam('categoryId', e.target.value || null)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={0}
            placeholder="Min ₹"
            aria-label="Minimum price"
            value={minPriceParam}
            onChange={(e) => updateParam('minPrice', e.target.value || null)}
            className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Max ₹"
            aria-label="Maximum price"
            value={maxPriceParam}
            onChange={(e) => updateParam('maxPrice', e.target.value || null)}
            className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />

          <select
            aria-label="Sort products"
            value={sortParam}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading products..." />
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">{error}</div>
        ) : (
          <>
            <ProductGrid products={pageData?.content ?? []} />
            {pageData && pageData.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={pageData.page === 0}
                  onClick={() => updateParam('page', String(pageData.page - 1))}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="px-3 text-sm font-medium text-slate-600">
                  Page {pageData.page + 1} of {pageData.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pageData.page + 1 >= pageData.totalPages}
                  onClick={() => updateParam('page', String(pageData.page + 1))}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
