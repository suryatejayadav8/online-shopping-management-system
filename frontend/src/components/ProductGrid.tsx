import type { Product } from '../types';
import { ProductCard } from './ProductCard';

export function ProductGrid({
  products,
  emptyTitle = 'No electronics found',
  emptyMessage = 'Try adjusting your search keywords, brand, or category filters.',
}: {
  products: Product[];
  emptyTitle?: string;
  emptyMessage?: string;
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#EEE7DF] bg-[#FFF9F3] p-12 text-center">
        <h3 className="font-display text-xl font-bold text-[#172C3A]">{emptyTitle}</h3>
        <p className="mt-1.5 text-sm text-[#777777]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
