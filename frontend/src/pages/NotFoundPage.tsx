import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="font-mono text-6xl font-extrabold text-[#EF8954]">404</span>
      <h1 className="mt-4 font-display text-3xl font-bold text-[#172C3A]">Page Not Found</h1>
      <p className="mt-2 text-sm text-[#777777]">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-[#EF8954] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#E2743D]"
      >
        Return Home
      </Link>
    </div>
  );
}
