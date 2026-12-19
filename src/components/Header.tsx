'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Knowledge', href: '/blogs' },
  { label: 'About', href: '/about' },
  { label: 'Ayurveda', href: '/ayurveda' },
  { label: 'Contact', href: '/contact' }
];

export const Header: React.FC = () => {
  const pathname = usePathname();
  const { cartCount, setIsCartOpen, setIsSearchOpen, setIsAccountOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-ink/10">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-7 h-[72px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 -ml-2 rounded-full text-ink hover:bg-sage transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            aria-label="Janaki Ayurvedha Store Home"
            onClick={() => setMobileMenuOpen(false)}
          >
            <BrandMark />
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-7 lg:gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1.5 text-[14px] font-medium transition-colors ${
                  active
                    ? 'text-forest font-semibold after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-forest after:rounded-full'
                    : 'text-ink/80 hover:text-forest'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-ink hover:bg-sage transition-colors"
            aria-label="Search products"
          >
            <Search className="w-[19px] h-[19px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => setIsAccountOpen(true)}
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-ink hover:bg-sage transition-colors"
            aria-label="Account"
          >
            <User className="w-[19px] h-[19px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative w-9 h-9 rounded-full inline-flex items-center justify-center text-ink hover:bg-sage transition-colors"
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <ShoppingCart className="w-[19px] h-[19px]" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-botanical text-white text-[10.5px] font-semibold inline-flex items-center justify-center leading-none">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-ink/10 bg-white px-5 py-3 flex flex-col divide-y divide-ink/5"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`py-3 text-[15px] font-medium ${
                isActive(item.href) ? 'text-forest font-semibold' : 'text-ink/80'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};
