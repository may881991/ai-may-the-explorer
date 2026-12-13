import { useEffect, useState } from 'react';
import { Check, Code2, Copy, FileText } from 'lucide-react';
import type { ResourcePrompt } from '../types/resource.ts';
import { useLocale } from '../lib/i18n.tsx';

interface PromptsTabPanelProps {
  resourceTitle: string;
  prompts: ResourcePrompt[];
}

function hasMarkdownSyntax(text: string): boolean {
  return /^#{1,3}\s/m.test(text) || /\*\*[^*]+\*\*/.test(text);
}

function convertMarkdownPromptToNormal(md: string): string {
  return md
    .replace(/^#{1,3}\s+(.+)$/gm, (_match, heading: string) =>
      heading.trim().toUpperCase(),
    )
    .replace(/`<job_description>`/g, 'Job Description')
    .replace(/`<career_profile>`/g, 'Career Profile')
    .replace(/<job_description>/g, 'JOB DESCRIPTION:')
    .replace(/<\/job_description>/g, '')
    .replace(/<career_profile>/g, 'CAREER PROFILE:')
    .replace(/<\/career_profile>/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function PromptsTabPanel({
  resourceTitle,
  prompts,
}: PromptsTabPanelProps) {
  const { locale, t } = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const [promptFormat, setPromptFormat] = useState<'markdown' | 'normal'>(
    'markdown',
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  // Reset active tab safely if prompts list changes
  useEffect(() => {
    if (activeIndex >= prompts.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, prompts.length]);

  if (prompts.length === 0) return null;

  const activePrompt = prompts[activeIndex] ?? prompts[0];
  const stepTitle =
    locale === 'my'
      ? activePrompt.titleMy || activePrompt.titleEn
      : activePrompt.titleEn;
  const stepGoal =
    locale === 'my'
      ? activePrompt.goalMy || activePrompt.goalEn
      : activePrompt.goalEn;
  const rawPromptText =
    locale === 'my'
      ? activePrompt.promptMy || activePrompt.promptEn
      : activePrompt.promptEn;
  const stepTip =
    locale === 'my'
      ? activePrompt.tipMy || activePrompt.tipEn
      : activePrompt.tipEn;

  const supportsFormatSwitch = hasMarkdownSyntax(rawPromptText);
  const displayedPromptText =
    supportsFormatSwitch && promptFormat === 'normal'
      ? convertMarkdownPromptToNormal(rawPromptText)
      : rawPromptText;

  const currentCopyKey = `${activePrompt.step}-${supportsFormatSwitch ? promptFormat : 'default'}`;
  const isCopied = copiedKey === currentCopyKey;

  const handleCopyCurrent = async () => {
    try {
      await navigator.clipboard.writeText(displayedPromptText);
      setCopiedKey(currentCopyKey);
      window.setTimeout(
        () =>
          setCopiedKey((prev) => (prev === currentCopyKey ? null : prev)),
        2200,
      );
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyAll = async () => {
    const combined = [
      resourceTitle,
      '',
      ...prompts.map((p) => {
        const pTitle = locale === 'my' ? p.titleMy || p.titleEn : p.titleEn;
        const pBody = locale === 'my' ? p.promptMy || p.promptEn : p.promptEn;
        const formattedBody =
          hasMarkdownSyntax(pBody) && promptFormat === 'normal'
            ? convertMarkdownPromptToNormal(pBody)
            : pBody;
        return `${pTitle}\n\n${formattedBody}\n`;
      }),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(combined);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section
      id="ready-prompts"
      aria-labelledby="prompts-section-heading"
      className="space-y-6 scroll-mt-24"
    >
      {/* Section Header */}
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
          onClick={handleCopyAll}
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

      {/* Prompt Tabs (Prompt 1 | Prompt 2 | Prompt 3) */}
      <div
        role="tablist"
        aria-label="Prompt templates"
        className="flex flex-wrap items-center gap-2"
      >
        {prompts.map((p, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={p.step}
              type="button"
              role="tab"
              id={`prompt-tab-${p.step}`}
              aria-selected={isSelected}
              aria-controls={`prompt-panel-${p.step}`}
              onClick={() => setActiveIndex(idx)}
              className={`px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75] ${
                isSelected
                  ? 'bg-[#263D75] text-[#FAF7F2]'
                  : 'bg-[#FAF7F2] text-[#263D75] border border-[#263D75]/18 hover:bg-[#263D75]/6'
              }`}
            >
              {t.detail.stepLabel(p.step)}
            </button>
          );
        })}
      </div>

      {/* Active Prompt Tab Panel */}
      <div
        role="tabpanel"
        id={`prompt-panel-${activePrompt.step}`}
        aria-labelledby={`prompt-tab-${activePrompt.step}`}
        className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-display text-xs font-bold text-[#9E4E16] tabular-nums">
              {t.detail.stepLabel(activePrompt.step)}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#263D75]">
              {stepTitle.startsWith('Prompt ')
                ? stepTitle
                : `${String(activePrompt.step).padStart(2, '0')}. ${stepTitle}`}
            </h3>
            {stepGoal && (
              <p className="text-sm sm:text-[15px] text-[#18264A]/75 leading-relaxed max-w-2xl">
                {stepGoal}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyCurrent}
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

        {/* Markdown vs. Normal Format Switcher (for Markdown prompts like Prompt 2) */}
        {supportsFormatSwitch && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#263D75]/10">
            <span className="text-xs font-medium text-[#18264A]/70">
              {locale === 'my'
                ? 'Prompt ပုံစံ ရွေးချယ်ရန် -'
                : 'Choose prompt format:'}
            </span>
            <div
              role="group"
              aria-label={
                locale === 'my' ? 'Prompt format' : 'Prompt format switcher'
              }
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5F0E8] border border-[#263D75]/15"
            >
              <button
                type="button"
                aria-pressed={promptFormat === 'markdown'}
                onClick={() => setPromptFormat('markdown')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  promptFormat === 'markdown'
                    ? 'bg-[#263D75] text-[#FAF7F2]'
                    : 'text-[#263D75] hover:bg-[#263D75]/8'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {locale === 'my' ? 'Markdown ပုံစံ' : 'Markdown Format'}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={promptFormat === 'normal'}
                onClick={() => setPromptFormat('normal')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  promptFormat === 'normal'
                    ? 'bg-[#263D75] text-[#FAF7F2]'
                    : 'text-[#263D75] hover:bg-[#263D75]/8'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {locale === 'my' ? 'ပုံမှန်စာသား (Normal)' : 'Normal Format'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Prompt Display Box */}
        <div className="rounded-xl bg-[#F5F0E8] border border-[#263D75]/10 p-5">
          <pre
            className={`whitespace-pre-wrap text-[#18264A] leading-relaxed ${
              supportsFormatSwitch && promptFormat === 'markdown'
                ? 'font-mono text-[13px] sm:text-sm'
                : 'font-sans text-sm sm:text-[15px]'
            }`}
          >
            {displayedPromptText}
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
      </div>
    </section>
  );
}
