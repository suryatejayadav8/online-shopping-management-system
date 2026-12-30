import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { catalogApi, extractErrorMessage } from '../services/api';
import type { Product } from '../types';
import { ProductGrid } from '../components/ProductGrid';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    catalogApi
      .searchProducts({ q: query, sort, size: 24 })
      .then((res) => {
        if (!active) return;
        setProducts(res.content);
        setTotal(res.totalElements);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Search request failed.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-[#EEE7DF] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Search</span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">
            Search Results {query ? `for "${query}"` : ''}
          </h1>
          <p className="mt-1 text-sm text-[#777777]">{total} matching electronics item(s) found.</p>
        </div>

        <select
          aria-label="Sort search results"
          value={sort}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams);
            next.set('sort', e.target.value);
            setSearchParams(next);
          }}
          className="rounded-xl border border-[#EEE7DF] bg-white px-3 py-2 text-sm text-[#172C3A] focus:border-[#EF8954] focus:outline-none"
        >
          <option value="newest">Newest Arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Searching catalog..." />
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">{error}</div>
        ) : (
          <ProductGrid
            products={products}
            emptyTitle="No matching electronics"
            emptyMessage="Try searching with a different product name, brand, or category keyword."
          />
        )}
      </div>
    </div>
  );
}
