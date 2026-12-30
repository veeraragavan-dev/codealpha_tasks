import React, { useState } from 'react';
import { Mail, Phone, MapPin, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { categories, navigate, pushToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      pushToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubscribed(true);
    setEmail('');
    pushToast('Subscribed to ShopEase updates!', 'success');
  };

  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand & Contact */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="text-xl font-bold tracking-tight text-slate-900 cursor-pointer"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Shop<span className="text-blue-600">Ease</span>
            </button>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
              Curated electronics, mobile hardware, modern apparel, and home essentials backed by
              transparent pricing and fast delivery.
            </p>
            <div className="space-y-2 text-sm text-slate-600 pt-1">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                support@shopease.com
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                +1 (415) 555-0192
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                548 Market Street, San Francisco
              </p>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Categories</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'catalog', category: cat.slug, collection: 'all' })}
                    className="hover:text-blue-600 transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Account */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Customer Care</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'orders' })}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Track Your Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'cart' })}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Shopping Cart
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'auth', mode: 'login' })}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'auth', mode: 'register' })}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Create Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'admin', tab: 'overview' })}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Admin Console
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter & Social */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Stay Updated</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Receive seasonal product drops and member-only offers once a week.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 py-2">
                <Check className="w-4 h-4" />
                You are subscribed.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address"
                  className="flex-1 h-10 px-3.5 rounded-xl bg-slate-100 border border-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-blue-600 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Join
                </button>
              </form>
            )}
            <div className="flex items-center gap-4 pt-2 text-xs font-medium text-slate-500">
              <a
                href="#social-instagram"
                onClick={(e) => {
                  e.preventDefault();
                  pushToast('Instagram: @shopease.store', 'info');
                }}
                className="hover:text-blue-600 transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#social-x"
                onClick={(e) => {
                  e.preventDefault();
                  pushToast('X / Twitter: @shopease', 'info');
                }}
                className="hover:text-blue-600 transition-colors"
              >
                X
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#social-youtube"
                onClick={(e) => {
                  e.preventDefault();
                  pushToast('YouTube: ShopEase Official', 'info');
                }}
                className="hover:text-blue-600 transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ShopEase Online Shopping Store. All rights reserved.</p>
          <p>30-day returns · Encrypted checkout · 24/7 customer support</p>
        </div>
      </div>
    </footer>
  );
};
