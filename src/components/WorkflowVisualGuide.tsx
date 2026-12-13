import { useState } from 'react';
import { ArrowDown, Maximize2, X } from 'lucide-react';
import {
  AI_WORKFLOW_01_STEPS,
  type WorkflowStepSlide,
} from '../lib/illustrations.ts';
import { useLocale } from '../lib/i18n.tsx';

export function WorkflowVisualGuide() {
  const { locale } = useLocale();
  const [zoomedStep, setZoomedStep] = useState<WorkflowStepSlide | null>(null);

  const heading =
    locale === 'my'
      ? 'AI Workflow 01 — အဆင့် (၄) ဆင့် လမ်းညွှန်'
      : 'AI Workflow 01 — 4-Step Walkthrough';
  const subtitle =
    locale === 'my'
      ? 'အောက်ပါ အဆင့် ၁ မှ ၄ အထိ ပုံနှင့် ရှင်းလင်းချက်များကို အစဉ်လိုက် ဖတ်ရှုပြီး ကိုယ်ပိုင် Resume ကို တည်ဆောက်နိုင်ပါသည်။'
      : 'Follow each step below with its visual guide and instructions to build your own polished resume.';

  return (
    <section
      aria-labelledby="workflow-visual-guide-heading"
      className="space-y-8"
    >
      <div className="pb-5 border-b border-[#263D75]/12 space-y-2 max-w-2xl">
        <p className="text-xs font-semibold text-[#9E4E16]">
          AI Workflow 01 · Resume Building
        </p>
        <h2
          id="workflow-visual-guide-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-[#263D75]"
        >
          {heading}
        </h2>
        <p className="text-sm sm:text-base text-[#18264A]/75 leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* All 4 Steps Displayed Clearly with Image + Text */}
      <ol className="space-y-8">
        {AI_WORKFLOW_01_STEPS.map((item, idx) => {
          const title = locale === 'my' ? item.titleMy : item.titleEn;
          const paragraphs =
            locale === 'my' ? item.paragraphsMy : item.paragraphsEn;
          const output = locale === 'my' ? item.outputMy : item.outputEn;
          const alt = locale === 'my' ? item.altMy : item.altEn;
          const stepLabel = locale === 'my' ? item.labelMy : item.labelEn;
          const imageOnRight = idx % 2 === 1;

          return (
            <li
              key={item.id}
              className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Step Visual */}
                <div
                  className={`lg:col-span-5 bg-[#F7F3EA] p-4 sm:p-5 flex items-center justify-center border-b lg:border-b-0 border-[#263D75]/10 ${
                    imageOnRight
                      ? 'lg:order-2 lg:border-l'
                      : 'lg:order-1 lg:border-r'
                  }`}
                >
                  <div className="relative w-full max-w-[340px] rounded-xl overflow-hidden border border-[#263D75]/12 bg-[#F7F3EA]">
                    <img
                      src={item.src}
                      alt={alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto block"
                    />
                    <button
                      type="button"
                      onClick={() => setZoomedStep(item)}
                      aria-label={
                        locale === 'my'
                          ? `${title} ပုံကြီးချဲ့ကြည့်ရန်`
                          : `Zoom ${title}`
                      }
                      className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#263D75]/90 text-[#FAF7F2] text-xs font-medium hover:bg-[#263D75] transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{locale === 'my' ? 'ချဲ့ကြည့်မည်' : 'Zoom'}</span>
                    </button>
                  </div>
                </div>

                {/* Step Text */}
                <div
                  className={`lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5 ${
                    imageOnRight ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div className="space-y-2">
                    <p className="font-display text-xs font-bold text-[#9E4E16] tabular-nums">
                      {stepLabel}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#263D75] leading-snug">
                      {title}
                    </h3>
                  </div>

                  <div className="space-y-3 text-base text-[#18264A]/85 leading-relaxed max-w-xl">
                    {paragraphs.map((line, pIdx) => (
                      <p key={pIdx}>{line}</p>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#263D75]/10 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs sm:text-sm font-semibold text-[#263D75]">
                      {output}
                    </p>

                    {item.step === 2 && (
                      <a
                        href="#ready-prompts"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#9E4E16] hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        <span>
                          {locale === 'my'
                            ? 'Ready-to-Use Prompts များကြည့်ရန်'
                            : 'Jump to Ready-to-Use Prompts'}
                        </span>
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Fullscreen Zoom Modal */}
      {zoomedStep && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            locale === 'my' ? zoomedStep.titleMy : zoomedStep.titleEn
          }
          onClick={() => setZoomedStep(null)}
          className="fixed inset-0 z-50 bg-[#18264A]/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center gap-3"
          >
            <div className="w-full flex items-center justify-between text-[#FAF7F2]">
              <p className="text-sm font-medium truncate pr-4">
                {locale === 'my' ? zoomedStep.titleMy : zoomedStep.titleEn}
              </p>
              <button
                type="button"
                onClick={() => setZoomedStep(null)}
                aria-label="Close"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FAF7F2]/15 text-[#FAF7F2] hover:bg-[#FAF7F2]/25 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <img
              src={zoomedStep.src}
              alt={locale === 'my' ? zoomedStep.altMy : zoomedStep.altEn}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto rounded-2xl object-contain bg-[#F7F3EA]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
