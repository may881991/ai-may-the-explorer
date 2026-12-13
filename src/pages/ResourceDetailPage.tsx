import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileText,
  Link2,
  RefreshCw,
} from 'lucide-react';
import type { ResourceDTO } from '../types/resource.ts';
import { useLocale } from '../lib/i18n.tsx';
import { getIllustration } from '../lib/illustrations.ts';
import { formatDate, formatFileSize, updatePageMeta } from '../lib/format.ts';
import { IllustrationFrame } from '../components/IllustrationFrame.tsx';
import { ResponsibleAiNotice } from '../components/ResponsibleAiNotice.tsx';
import { WorkflowVisualGuide } from '../components/WorkflowVisualGuide.tsx';

export function ResourceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, t } = useLocale();

  const [resource, setResource] = useState<ResourceDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [downloadNotice, setDownloadNotice] = useState<boolean>(false);

  const loadResource = useCallback(async () => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotFound(false);
    setError(null);

    try {
      const res = await fetch(`/api/resources/${encodeURIComponent(slug)}`);
      if (res.status === 404) {
        setNotFound(true);
        setResource(null);
        return;
      }
      if (!res.ok) {
        throw new Error(t.library.errorTitle);
      }
      const data = (await res.json()) as { resource: ResourceDTO };
      setResource(data.resource);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.library.errorTitle);
    } finally {
      setLoading(false);
    }
  }, [slug, t.library.errorTitle]);

  useEffect(() => {
    loadResource();
  }, [loadResource]);

  // Update SEO title & meta tags for individual resource
  useEffect(() => {
    if (!resource) return;
    const title = locale === 'my' ? resource.titleMy : resource.titleEn;
    const summary = locale === 'my' ? resource.summaryMy : resource.summaryEn;
    updatePageMeta({
      title: `${title} | May The Explorer`,
      description: summary,
      path: `/resources/${resource.slug}`,
    });
  }, [resource, locale]);

  const handleCopyPrompt = async (step: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStep(step);
      window.setTimeout(() => setCopiedStep((prev) => (prev === step ? null : prev)), 2200);
    } catch {
      // Fallback ignored silently if clipboard blocked
    }
  };

  const handleCopyAllPrompts = async () => {
    if (!resource || resource.prompts.length === 0) return;
    const title = locale === 'my' ? resource.titleMy : resource.titleEn;
    const combined = [
      title,
      '',
      ...resource.prompts.map((p) => {
        const pTitle = locale === 'my' ? p.titleMy : p.titleEn;
        const pBody = locale === 'my' ? p.promptMy : p.promptEn;
        return `${p.step}. ${pTitle}\n\n${pBody}\n`;
      }),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(combined);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2400);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleDownloadClick = () => {
    setDownloadNotice(true);
    window.setTimeout(() => setDownloadNotice(false), 4000);
  };

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
        <div className="h-4 w-40 bg-[#263D75]/12 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-3 w-48 bg-[#263D75]/10 rounded" />
            <div className="h-10 w-4/5 bg-[#263D75]/15 rounded" />
            <div className="h-20 w-full bg-[#263D75]/10 rounded" />
          </div>
          <div className="lg:col-span-5 aspect-[4/3] bg-[#263D75]/10 rounded-2xl" />
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-[#263D75]/10 text-[#263D75] flex items-center justify-center mx-auto">
          <FileText className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#263D75]">
          {t.detail.notFoundTitle}
        </h1>
        <p className="text-base text-[#18264A]/75 max-w-md mx-auto">
          {t.detail.notFoundBody}
        </p>
        <div className="pt-2">
          <Link
            to="/resources"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-semibold hover:bg-[#1E3160] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.detail.backToLibrary}</span>
          </Link>
        </div>
      </main>
    );
  }

  if (error || !resource) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-[#E58A49]/20 text-[#9E4E16] flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#263D75]">
          {t.library.errorTitle}
        </h1>
        <p className="text-sm text-[#18264A]/75">{error}</p>
        <button
          type="button"
          onClick={loadResource}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-medium hover:bg-[#1E3160] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>{t.library.retry}</span>
        </button>
      </main>
    );
  }

  const title = locale === 'my' ? resource.titleMy : resource.titleEn;
  const summary = locale === 'my' ? resource.summaryMy : resource.summaryEn;
  const body = locale === 'my' ? resource.bodyMy : resource.bodyEn;
  const categoryName =
    locale === 'my' ? resource.category.nameMy : resource.category.nameEn;
  const typeLabel =
    t.resourceTypes[resource.resourceType] ?? resource.resourceType;
  const publishedDate = formatDate(resource.publishedAt, locale);
  const illustration = getIllustration(resource.illustrationKey, locale);
  const downloadHref = `/api/resources/${encodeURIComponent(resource.slug)}/download?locale=${locale}`;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      {/* Breadcrumb Back Link */}
      <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-4">
        <Link
          to="/resources"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#263D75] hover:underline underline-offset-4 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.detail.backToLibrary}</span>
        </Link>

        <button
          type="button"
          onClick={handleShareLink}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#263D75]/18 bg-[#FAF7F2] text-xs font-medium text-[#263D75] hover:bg-[#263D75]/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.detail.linkCopied}</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.detail.shareLink}</span>
            </>
          )}
        </button>
      </nav>

      {/* Resource Editorial Header */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#263D75]/75">
            <Link
              to={`/resources?category=${encodeURIComponent(resource.category.slug)}`}
              className="hover:underline underline-offset-4"
            >
              {categoryName}
            </Link>
            <span aria-hidden="true">·</span>
            <span className="text-[#9E4E16] font-semibold">{typeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{t.detail.freeAccess}</span>
            {publishedDate && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {t.detail.publishedOn} {publishedDate}
                </span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#263D75] leading-[1.15] text-balance">
            {title}
          </h1>

          <p className="text-base sm:text-lg text-[#18264A]/85 leading-relaxed">
            {summary}
          </p>

          {body && (
            <p className="text-sm sm:text-base text-[#18264A]/75 leading-relaxed max-w-2xl">
              {body}
            </p>
          )}
        </div>

        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <IllustrationFrame
            src={illustration.src}
            alt={illustration.alt}
            title={title}
            priority
            fit={illustration.fit}
            className={
              illustration.fit === 'contain'
                ? 'w-full max-w-[360px] aspect-[4/5] rounded-2xl border border-[#263D75]/15'
                : 'w-full h-full aspect-[4/3] lg:aspect-auto rounded-2xl border border-[#263D75]/12'
            }
            imgClassName={
              illustration.fit === 'contain' ? '' : 'lg:h-full object-cover'
            }
          />
        </div>
      </header>

      {/* Download Action Panel */}
      <section
        aria-label={t.detail.downloadSectionTitle}
        className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/15 p-6 sm:p-7"
      >
        {resource.file ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[#263D75]">
                {t.detail.downloadSectionTitle}
              </h2>
              <p className="text-sm text-[#18264A]/80 tabular-nums">
                {resource.file.originalName} · {resource.file.fileExtension} ·{' '}
                {formatFileSize(resource.file.sizeBytes)}
              </p>
              <p className="text-xs text-[#18264A]/60">
                {t.detail.noRegistrationRequired}
              </p>
              {downloadNotice && (
                <p
                  role="status"
                  className="text-xs font-medium text-[#263D75] pt-1"
                >
                  {t.detail.downloadStarted}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={downloadHref}
                download={resource.file.originalName}
                onClick={handleDownloadClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#E58A49] text-[#18264A] text-sm font-semibold hover:bg-[#DC7C38] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#263D75]"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.detail.downloadButton}</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-display text-lg font-bold text-[#263D75]">
                {t.detail.filePendingTitle}
              </h2>
              <p className="text-sm text-[#18264A]/75 leading-relaxed">
                {t.detail.filePendingBody}
              </p>
            </div>

            {resource.prompts.length > 0 && (
              <button
                type="button"
                onClick={handleCopyAllPrompts}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-semibold hover:bg-[#1E3160] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#263D75]"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.detail.copiedAll}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.detail.copyAllPrompts}</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </section>

      {/* Responsible AI Reminder (prominent and clear) */}
      <ResponsibleAiNotice
        noteEn={resource.responsibleAiNoteEn}
        noteMy={resource.responsibleAiNoteMy}
      />

      {/* AI Workflow 01 4-Step Visual Guide */}
      {resource.slug === 'your-resume-reimagined-with-ai' && (
        <WorkflowVisualGuide />
      )}

      {/* Step-by-Step Prompts Section */}
      {resource.prompts.length > 0 && (
        <section
          aria-labelledby="prompts-section-heading"
          className="space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#263D75]/12">
            <div className="space-y-2 max-w-2xl">
              <h2
                id="prompts-section-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#263D75]"
              >
                {t.detail.promptsHeading}
              </h2>
              <p className="text-sm sm:text-base text-[#18264A]/75 leading-relaxed">
                {t.detail.promptsSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyAllPrompts}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#263D75]/20 bg-[#FAF7F2] text-[#263D75] text-sm font-medium hover:bg-[#263D75]/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedAll ? (
                <>
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.detail.copiedAll}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.detail.copyAllPrompts}</span>
                </>
              )}
            </button>
          </div>

          <ol className="space-y-8">
            {resource.prompts.map((prompt) => {
              const stepTitle =
                locale === 'my'
                  ? prompt.titleMy || prompt.titleEn
                  : prompt.titleEn;
              const stepGoal =
                locale === 'my' ? prompt.goalMy || prompt.goalEn : prompt.goalEn;
              const stepPromptText =
                locale === 'my'
                  ? prompt.promptMy || prompt.promptEn
                  : prompt.promptEn;
              const stepTip =
                locale === 'my' ? prompt.tipMy || prompt.tipEn : prompt.tipEn;
              const isCopied = copiedStep === prompt.step;

              return (
                <li
                  key={prompt.step}
                  className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-6 sm:p-8 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="font-display text-xs font-bold text-[#9E4E16] tabular-nums">
                        {t.detail.stepLabel(prompt.step)}
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#263D75]">
                        {stepTitle.startsWith('Prompt ')
                          ? stepTitle
                          : `${String(prompt.step).padStart(2, '0')}. ${stepTitle}`}
                      </h3>
                      {stepGoal && (
                        <p className="text-sm sm:text-[15px] text-[#18264A]/75 leading-relaxed max-w-2xl">
                          {stepGoal}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopyPrompt(prompt.step, stepPromptText)
                      }
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75] ${
                        isCopied
                          ? 'bg-[#B9C7B4]/55 text-[#18264A]'
                          : 'bg-[#263D75] text-[#FAF7F2] hover:bg-[#1E3160]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{t.detail.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{t.detail.copyPrompt}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Clean prompt text block separated with subtle paper tone */}
                  <div className="rounded-xl bg-[#F5F0E8] border border-[#263D75]/10 p-5">
                    <pre className="whitespace-pre-wrap font-sans text-sm sm:text-[15px] text-[#18264A] leading-relaxed">
                      {stepPromptText}
                    </pre>
                  </div>

                  {stepTip && (
                    <p className="text-xs sm:text-sm text-[#18264A]/75 leading-relaxed">
                      <span className="font-semibold text-[#263D75]">
                        {t.detail.tipLabel}:
                      </span>{' '}
                      {stepTip}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
}
