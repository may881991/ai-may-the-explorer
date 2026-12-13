import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';
import type { ResourceDTO } from '../types/resource.ts';
import { useLocale } from '../lib/i18n.tsx';
import { getIllustration } from '../lib/illustrations.ts';
import { formatFileSize } from '../lib/format.ts';
import { IllustrationFrame } from './IllustrationFrame.tsx';

interface FeaturedResourceSpotlightProps {
  resource: ResourceDTO;
}

export function FeaturedResourceSpotlight({
  resource,
}: FeaturedResourceSpotlightProps) {
  const { locale, t } = useLocale();
  const title = locale === 'my' ? resource.titleMy : resource.titleEn;
  const summary = locale === 'my' ? resource.summaryMy : resource.summaryEn;
  const categoryName =
    locale === 'my' ? resource.category.nameMy : resource.category.nameEn;
  const typeLabel =
    t.resourceTypes[resource.resourceType] ?? resource.resourceType;
  const illustration = getIllustration(resource.illustrationKey, locale);
  const downloadHref = `/api/resources/${encodeURIComponent(resource.slug)}/download?locale=${locale}`;

  return (
    <section
      aria-labelledby="featured-resource-heading"
      className="bg-[#FAF7F2] rounded-2xl border border-[#263D75]/15 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Visual Side */}
        <div
          className={`lg:col-span-5 relative ${
            illustration.fit === 'contain'
              ? 'bg-[#F7F3EA] flex items-center justify-center p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[#263D75]/10'
              : 'min-h-[260px]'
          }`}
        >
          <IllustrationFrame
            src={illustration.src}
            alt={illustration.alt}
            title={title}
            priority
            fit={illustration.fit}
            className={
              illustration.fit === 'contain'
                ? 'w-full max-w-[380px] aspect-[4/5] rounded-xl'
                : 'w-full h-full aspect-[4/3] lg:aspect-auto'
            }
            imgClassName={
              illustration.fit === 'contain' ? '' : 'lg:h-full object-cover'
            }
          />
        </div>

        {/* Content Side */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div>
            {/* Clean unboxed metadata line */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#9E4E16] mb-3">
              <span>{t.featured.kicker}</span>
              <span aria-hidden="true" className="text-[#263D75]/40">
                ·
              </span>
              <span className="text-[#263D75]/75 font-medium">
                {categoryName}
              </span>
              <span aria-hidden="true" className="text-[#263D75]/40">
                ·
              </span>
              <span className="text-[#263D75]/75 font-medium">{typeLabel}</span>
            </div>

            <h2
              id="featured-resource-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#263D75] text-balance leading-tight mb-3"
            >
              {title}
            </h2>

            <p className="text-base text-[#18264A]/80 leading-relaxed max-w-2xl mb-6">
              {summary}
            </p>

            {/* Preview list of included prompts */}
            {resource.prompts.length > 0 && (
              <div className="mb-7 pt-5 border-t border-[#263D75]/10">
                <p className="text-xs font-semibold text-[#263D75]/75 mb-3">
                  {t.featured.promptsIncluded(resource.prompts.length)}
                </p>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#18264A]/85">
                  {resource.prompts.slice(0, 4).map((prompt) => (
                    <li
                      key={prompt.step}
                      className="flex items-baseline gap-2.5"
                    >
                      <span className="font-display text-xs font-bold text-[#9E4E16] tabular-nums shrink-0">
                        {String(prompt.step).padStart(2, '0')}.
                      </span>
                      <span className="leading-snug">
                        {locale === 'my' ? prompt.titleMy : prompt.titleEn}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/resources/${resource.slug}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-semibold hover:bg-[#1E3160] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#263D75]"
              >
                <span>{t.featured.openToolkit}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              {resource.file && (
                <a
                  href={downloadHref}
                  download={resource.file.originalName}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#E58A49] text-[#18264A] text-sm font-semibold hover:bg-[#DC7C38] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#263D75]"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {t.featured.freeDownload} ({resource.file.fileExtension} ·{' '}
                    {formatFileSize(resource.file.sizeBytes)})
                  </span>
                </a>
              )}
            </div>

            {!resource.file && (
              <p className="text-xs text-[#18264A]/65">
                {t.featured.fileComingSoon}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
