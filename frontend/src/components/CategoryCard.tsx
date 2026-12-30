import { Link } from 'react-router-dom';
import type { Category } from '../types';
import { resolveImageUrl } from '../utils/format';

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      to={`/products?categoryId=${category.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#EEE7DF] bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-[#EF8954]/60 hover:shadow-soft"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#FFF9F3]">
        <img
          src={resolveImageUrl(category.imageUrl)}
          alt={category.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="font-display text-lg font-semibold text-[#172C3A] transition group-hover:text-[#EF8954]">
          {category.name}
        </h3>
        <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#EF8954]">
          Explore Now &rarr;
        </span>
      </div>
    </Link>
  );
}
