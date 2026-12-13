import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileText } from 'lucide-react';
import type { ResourceDTO } from '../types/resource.ts';
import { useLocale } from '../lib/i18n.tsx';
import { getIllustration } from '../lib/illustrations.ts';
import { formatFileSize } from '../lib/format.ts';
import { IllustrationFrame } from './IllustrationFrame.tsx';

interface ResourceCardProps {
  resource: ResourceDTO;
}

export function ResourceCard({ resource }: ResourceCardProps) {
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
    <article className="group flex flex-col bg-[#FAF7F2] rounded-2xl border border-[#263D75]/12 overflow-hidden transition-transform duration-150 hover:-translate-y-0.5">
      <Link
        to={`/resources/${resource.slug}`}
        className={`block w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#263D75] ${
          illustration.fit === 'contain' ? 'aspect-[4/5] bg-[#F7F3EA]' : 'aspect-[4/3]'
        }`}
      >
        <IllustrationFrame
          src={illustration.src}
          alt={illustration.alt}
          title={title}
          fit={illustration.fit}
          className="w-full h-full"
          imgClassName="transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-col flex-1 p-6">
        {/* Unboxed editorial metadata kicker */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#263D75]/70 mb-2.5">
          <span>{categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#9E4E16] font-semibold">{typeLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{t.card.freeLabel}</span>
        </div>

        <h3 className="font-display text-xl font-bold text-[#263D75] leading-snug mb-2.5">
          <Link
            to={`/resources/${resource.slug}`}
            className="hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75] rounded-sm"
          >
            {title}
          </Link>
        </h3>

        <p className="text-sm text-[#18264A]/80 leading-relaxed mb-6 flex-1">
          {summary}
        </p>

        {/* Quiet secondary spec line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#18264A]/65 pb-4 mb-4 border-b border-[#263D75]/10 tabular-nums">
          {resource.prompts.length > 0 && (
            <>
              <span>{t.card.promptsCount(resource.prompts.length)}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          {resource.file ? (
            <span>
              {resource.file.fileExtension} ·{' '}
              {formatFileSize(resource.file.sizeBytes)}
            </span>
          ) : (
            <span>{t.card.filePending}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/resources/${resource.slug}`}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-medium hover:bg-[#1E3160] transition-colors duration-150 whitespace-nowrap shrink-0 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#263D75]"
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.card.openResource}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>

          {resource.file && (
            <a
              href={downloadHref}
              download={resource.file.originalName}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#E58A49] text-[#18264A] text-sm font-semibold hover:bg-[#DC7C38] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#263D75]"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.card.freeDownload}</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
