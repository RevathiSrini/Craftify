import React from 'react';
import { Mail, Facebook, Instagram, Twitter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const { addToast } = useAuth();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    addToast("Subscribed!", "Thank you for subscribing to Craftify newsletter.", "success");
    const form = e.target as HTMLFormElement;
    form.reset();
  };

  return (
    <footer className="bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-100 dark:border-neutral-900 mt-24 py-16" id="app-footer">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <span 
              onClick={() => onNavigate('home')} 
              className="text-2xl font-bold tracking-widest text-neutral-900 dark:text-white cursor-pointer hover:opacity-85 font-display"
              id="footer-logo"
            >
              CRAFTIFY<span className="text-amber-500">.</span>
            </span>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans mt-3">
              An online marketplace exclusively dedicated to handmade products. We help talented artisans showcase and sell their creations while preserving culture and heritage.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors" aria-label="Facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors" aria-label="Twitter">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-4 font-mono">
              Marketplace
            </h4>
            <ul className="space-y-3">
              {['home', 'products', 'categories', 'about', 'contact'].map((view) => (
                <li key={view}>
                  <button
                    onClick={() => onNavigate(view)}
                    className="text-sm text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500 transition-colors text-left"
                    id={`footer-link-${view}`}
                  >
                    {view.charAt(0).toUpperCase() + view.slice(1)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Become Seller & Help */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-4 font-mono">
              Join Us
            </h4>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => onNavigate('become-seller')}
                  className="text-sm text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500 transition-colors text-left"
                  id="footer-link-become-seller"
                >
                  Become a Seller
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="text-sm text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500 transition-colors text-left"
                  id="footer-link-help"
                >
                  FAQ & Support
                </button>
              </li>
              <li>
                <a href="#" className="text-sm text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500 transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500 transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-4 font-mono">
              Newsletter
            </h4>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-4">
              Get weekly stories behind handmade crafts and artisan interviews directly in your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2" id="footer-newsletter">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Your email address"
                  className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 pl-3 pr-10 text-sm text-neutral-800 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                  id="newsletter-email"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1.5 p-1 text-neutral-400 hover:text-amber-600 dark:hover:text-amber-500"
                  aria-label="Subscribe"
                  id="newsletter-submit"
                >
                  <Mail className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="border-t border-neutral-150 dark:border-neutral-900 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-neutral-400 dark:text-neutral-500">
            &copy; {new Date().getFullYear()} Craftify Inc. Handmade with passion, delivered with love.
          </p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500">
            Dedicated to promoting cultural heritage and preserving traditional craftsmanship globally.
          </p>
        </div>
      </div>
    </footer>
  );
}
