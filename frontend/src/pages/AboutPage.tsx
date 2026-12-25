import { ShieldCheck, Database, Cpu, Layers } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-brand-900 p-10 text-white shadow-xl">
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">About NovaMart</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-indigo-100">
          NovaMart is a production-style Online Shopping Management System engineered as an end-to-end Java Full-Stack and DevOps CI/CD showcase. Every interaction—from passwordless 6-digit email OTP verification to transactional checkout—is backed by Spring Boot 3, Spring Security, and MySQL 8.4.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <ShieldCheck className="h-7 w-7 text-brand-600" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">Zero-Password OTP Security</h2>
          <p className="mt-2 text-sm text-slate-600">
            Accounts authenticate using cryptographically generated 6-digit OTPs hashed with HMAC-SHA256, rate-limited per email/IP, and exchanged for stateless JWT cookies.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Database className="h-7 w-7 text-emerald-600" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">ACID MySQL 8.4 Persistence</h2>
          <p className="mt-2 text-sm text-slate-600">
            InnoDB transactions with pessimistic row locks protect stock accuracy during concurrent checkouts and automatically restore inventory upon eligible cancellations.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Cpu className="h-7 w-7 text-amber-600" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">Automated CI/CD Pipeline</h2>
          <p className="mt-2 text-sm text-slate-600">
            Built with Docker Compose, Jenkins multi-stage pipelines, SonarQube quality gates, JUnit 5 + Vitest automated test suites, and cloud deployments on Vercel &amp; Render.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Layers className="h-7 w-7 text-indigo-600" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">Clean Layered Architecture</h2>
          <p className="mt-2 text-sm text-slate-600">
            Strict DTO boundaries, global exception handling, role-based admin isolation, and responsive Tailwind CSS UI components.
          </p>
        </div>
      </div>
    </div>
  );
}
