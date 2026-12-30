import { ShieldCheck, Database, Cpu, Layers } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#EEE7DF] bg-gradient-to-br from-[#FFF9F3] via-[#F8E5D6]/50 to-[#FFF9F3] p-10 shadow-card">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#EF8954]">Architecture &amp; Vision</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#172C3A] sm:text-4xl">About ELECTROHUB</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#777777]">
          ELECTROHUB is a full-stack electronics e-commerce application engineered as an end-to-end Java Full-Stack and DevOps CI/CD showcase. Every interaction—from passwordless 6-digit email OTP verification to transactional checkout—is backed by Spring Boot 3, Spring Security, and MySQL 8.4.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <ShieldCheck className="h-7 w-7 text-[#EF8954]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#172C3A]">Zero-Password OTP Security</h2>
          <p className="mt-2 text-sm text-[#777777]">
            Accounts authenticate using cryptographically generated 6-digit OTPs hashed with HMAC-SHA256, rate-limited per email/IP, and exchanged for stateless JWT cookies.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <Database className="h-7 w-7 text-[#EF8954]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#172C3A]">ACID MySQL 8.4 Persistence</h2>
          <p className="mt-2 text-sm text-[#777777]">
            InnoDB transactions with pessimistic row locks protect stock accuracy during concurrent checkouts and automatically restore inventory upon eligible cancellations.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <Cpu className="h-7 w-7 text-[#EF8954]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#172C3A]">Automated CI/CD Pipeline</h2>
          <p className="mt-2 text-sm text-[#777777]">
            Built with Docker Compose, Jenkins multi-stage pipelines, SonarQube quality gates, JUnit 5 + Vitest automated test suites, and cloud deployments on Vercel &amp; Render.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <Layers className="h-7 w-7 text-[#EF8954]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#172C3A]">Clean Layered Architecture</h2>
          <p className="mt-2 text-sm text-[#777777]">
            Strict DTO boundaries, global exception handling, role-based admin isolation, and responsive React + Tailwind CSS components.
          </p>
        </div>
      </div>
    </div>
  );
}
