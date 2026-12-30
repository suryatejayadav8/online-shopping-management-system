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
        placeholder="Search for products..."
        className="w-full rounded-full border border-[#EEE7DF] bg-[#FFF9F3] py-2 pl-4 pr-10 text-sm text-[#172C3A] placeholder:text-[#777777] transition focus:border-[#EF8954] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F8E5D6]"
      />
      <button
        type="submit"
        aria-label="Submit search"
        className="absolute right-2 rounded-full p-1.5 text-[#777777] transition hover:text-[#EF8954]"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}
