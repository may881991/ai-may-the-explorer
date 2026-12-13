import { Link } from 'react-router-dom';
import { useLocale } from '../lib/i18n.tsx';

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-[#263D75]/12 bg-[#FAF7F2] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-md space-y-2.5">
            <Link
              to="/resources"
              className="font-display text-lg font-bold text-[#263D75] tracking-tight"
            >
              {t.brandName}
            </Link>
            <p className="text-sm text-[#18264A]/75 leading-relaxed">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-[#18264A]/60">{t.footer.privacyNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-medium text-[#263D75]">
            <Link
              to="/resources"
              className="hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t.nav.resources}
            </Link>
            <Link
              to="/resources/your-resume-reimagined-with-ai"
              className="hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t.nav.featured}
            </Link>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#263D75]/10 text-xs text-[#18264A]/60">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
