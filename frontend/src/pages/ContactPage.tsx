import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Clock, Send } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

export function ContactPage() {
  const { notify } = useNotification();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 10) {
      notify('Please provide your name, a valid email, and a message (at least 10 characters).', 'error');
      return;
    }
    setSubmitted(true);
    notify('Your support inquiry has been received. We will respond shortly.', 'success');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Help &amp; Support</span>
      <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">Contact Support</h1>
      <p className="mt-1 text-sm text-[#777777]">Have a question about an order, product, or account? Reach out below.</p>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 shadow-card">
            <Mail className="h-5 w-5 text-[#EF8954]" />
            <h2 className="mt-2 font-bold text-[#172C3A]">Email Support</h2>
            <p className="text-sm text-[#777777]">suryatejayadav4137@gmail.com</p>
          </div>
          <div className="rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 shadow-card">
            <MapPin className="h-5 w-5 text-[#EF8954]" />
            <h2 className="mt-2 font-bold text-[#172C3A]">Operations Hub</h2>
            <p className="text-sm text-[#777777]">Hyderabad, Telangana, India</p>
          </div>
          <div className="rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 shadow-card">
            <Clock className="h-5 w-5 text-[#EF8954]" />
            <h2 className="mt-2 font-bold text-[#172C3A]">Support Hours</h2>
            <p className="text-sm text-[#777777]">24/7 Support · Quick Response</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-[#EEE7DF] bg-white p-6 shadow-card md:col-span-2">
          {submitted && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              Thank you! Your inquiry was submitted successfully.
            </div>
          )}
          <div>
            <label htmlFor="contact-name" className="block text-sm font-semibold text-[#172C3A]">Your Name</label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#172C3A] focus:border-[#EF8954] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-sm font-semibold text-[#172C3A]">Email Address</label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#172C3A] focus:border-[#EF8954] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-message" className="block text-sm font-semibold text-[#172C3A]">Message</label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#172C3A] focus:border-[#EF8954] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#EF8954] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#E2743D]"
          >
            <Send className="h-4 w-4" />
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
