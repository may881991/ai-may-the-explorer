import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, Menu, X } from 'lucide-react';
import { useLocale } from '../lib/i18n.tsx';

export function Navbar() {
  const { locale, toggleLocale, t } = useLocale();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) =>
    location.pathname === path ||
    (path === '/resources' && location.pathname === '/');

  return (
    <header className="sticky top-0 z-40 bg-[#F5F0E8]/95 backdrop-blur-sm border-b border-[#263D75]/12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <Link
          to="/resources"
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#263D75] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75] rounded-sm"
        >
          {t.brandName}
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#18264A]/80"
        >
          <Link
            to="/resources"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#263D75] ${
              isActive('/resources')
                ? 'text-[#263D75] font-semibold underline decoration-[#E58A49] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            {t.nav.resources}
          </Link>
          <Link
            to="/resources/your-resume-reimagined-with-ai"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#263D75] ${
              location.pathname === '/resources/your-resume-reimagined-with-ai'
                ? 'text-[#263D75] font-semibold underline decoration-[#E58A49] decoration-2 underline-offset-8'
                : ''
            }`}
          >
            {t.nav.featured}
          </Link>
        </nav>

        {/* Zone 3: Single primary action (Language Switcher) + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={
              locale === 'en'
                ? 'Switch language to Burmese'
                : 'Switch language to English'
            }
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#263D75] text-[#FAF7F2] text-sm font-medium hover:bg-[#1E3160] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#263D75]"
          >
            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.nav.switchLanguage}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.menu}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#263D75]/20 text-[#263D75] hover:bg-[#263D75]/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#263D75]/12 bg-[#FAF7F2] px-4 py-4 space-y-1"
        >
          <Link
            to="/resources"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-3 rounded-lg text-base font-medium text-[#263D75] hover:bg-[#263D75]/5"
          >
            {t.nav.resources}
          </Link>
          <Link
            to="/resources/your-resume-reimagined-with-ai"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-3 rounded-lg text-base font-medium text-[#263D75] hover:bg-[#263D75]/5"
          >
            {t.nav.featured}
          </Link>
        </nav>
      )}
    </header>
  );
}
