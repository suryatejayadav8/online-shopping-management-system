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
      <h1 className="font-display text-3xl font-extrabold text-slate-900">Contact Support</h1>
      <p className="mt-1 text-sm text-slate-500">Have a question about an order, product, or account? Reach out below.</p>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Mail className="h-5 w-5 text-brand-600" />
            <h2 className="mt-2 font-bold text-slate-900">Email Support</h2>
            <p className="text-sm text-slate-600">suryatejayadav4137@gmail.com</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <MapPin className="h-5 w-5 text-brand-600" />
            <h2 className="mt-2 font-bold text-slate-900">Operations Hub</h2>
            <p className="text-sm text-slate-600">Hyderabad, Telangana, India</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Clock className="h-5 w-5 text-brand-600" />
            <h2 className="mt-2 font-bold text-slate-900">Support Hours</h2>
            <p className="text-sm text-slate-600">Mon – Sat · 9:00 AM – 7:00 PM IST</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
          {submitted && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              Thank you! Your inquiry was submitted successfully.
            </div>
          )}
          <div>
            <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-700">Your Name</label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-sm font-semibold text-slate-700">Email Address</label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-700">Message</label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            <Send className="h-4 w-4" />
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
