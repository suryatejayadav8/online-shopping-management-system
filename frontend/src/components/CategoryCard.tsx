import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Category } from '../types';
import { resolveImageUrl } from '../utils/format';

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      to={`/products?categoryId=${category.id}`}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={resolveImageUrl(category.imageUrl)}
          alt={category.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 group-hover:text-brand-600">{category.name}</h3>
          <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600" />
        </div>
        {category.description && (
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">{category.description}</p>
        )}
      </div>
    </Link>
  );
}
