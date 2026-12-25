import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export function SearchBar({ initialQuery = '', className = '' }: { initialQuery?: string; className?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`} role="search">
      <label htmlFor="global-product-search" className="sr-only">
        Search products
      </label>
      <input
        id="global-product-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search headphones, keyboards, sneakers..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
      />
      <button
        type="submit"
        aria-label="Submit search"
        className="absolute right-1.5 rounded-lg bg-brand-600 p-1.5 text-white transition hover:bg-brand-700"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}
