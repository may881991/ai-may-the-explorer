import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { AI_WORKFLOW_01_SLIDES } from '../lib/illustrations.ts';
import { useLocale } from '../lib/i18n.tsx';

export function WorkflowVisualGuide() {
  const { locale } = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const slides = AI_WORKFLOW_01_SLIDES;
  const activeSlide = slides[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const heading =
    locale === 'my'
      ? 'AI Workflow 01 — အဆင့် (၄) ဆင့် ရုပ်ပုံလမ်းညွှန်'
      : 'AI Workflow 01 — 4-Step Visual Guide';
  const subtitle =
    locale === 'my'
      ? 'အောက်ပါ ရုပ်ပုံလမ်းညွှန် အဆင့် ၁ မှ ၄ အထိ ကြည့်ရှုပြီး ကိုယ်ပိုင် Resume ကို အဆင့်လိုက် တည်ဆောက်နိုင်ပါသည်။'
      : 'Browse the visual walkthrough from overview through Step 1 to Step 4 before copying the prompts below.';

  return (
    <section
      aria-labelledby="workflow-visual-guide-heading"
      className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#263D75]/10">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#9E4E16] tabular-nums">
            AI Workflow 01 · {activeIndex + 1} / {slides.length}
          </p>
          <h2
            id="workflow-visual-guide-heading"
            className="font-display text-2xl font-bold text-[#263D75]"
          >
            {heading}
          </h2>
          <p className="text-sm text-[#18264A]/75 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={locale === 'my' ? 'ယခင်ပုံ' : 'Previous slide'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#263D75]/20 bg-[#F5F0E8] text-[#263D75] hover:bg-[#263D75]/8 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={locale === 'my' ? 'နောက်ပုံ' : 'Next slide'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#263D75]/20 bg-[#F5F0E8] text-[#263D75] hover:bg-[#263D75]/8 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Step selector tabs */}
      <div
        role="tablist"
        aria-label="Workflow slides"
        className="flex flex-wrap items-center gap-2"
      >
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setActiveIndex(idx)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-[#263D75] text-[#FAF7F2]'
                  : 'bg-[#F5F0E8] text-[#263D75] border border-[#263D75]/15 hover:bg-[#263D75]/6'
              }`}
            >
              {locale === 'my' ? slide.labelMy : slide.labelEn}
            </button>
          );
        })}
      </div>

      {/* Active Slide Stage + Thumbnail Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="relative w-full max-w-[460px] rounded-2xl overflow-hidden border border-[#263D75]/15 bg-[#F7F3EA]">
            <img
              src={activeSlide.src}
              alt={locale === 'my' ? activeSlide.altMy : activeSlide.altEn}
              referrerPolicy="no-referrer"
              className="w-full h-auto block"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={
                locale === 'my' ? 'ပုံကြီးချဲ့ကြည့်ရန်' : 'Expand slide'
              }
              className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#263D75]/90 text-[#FAF7F2] text-xs font-medium hover:bg-[#263D75] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'my' ? 'ချဲ့ကြည့်မည်' : 'Zoom'}</span>
            </button>
          </div>
          <p className="mt-3 text-sm font-medium text-[#263D75] text-center">
            {locale === 'my' ? activeSlide.titleMy : activeSlide.titleEn}
          </p>
        </div>

        {/* All 5 Slide Thumbnails */}
        <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
          {slides.map((slide, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer bg-[#F7F3EA] ${
                  isCurrent
                    ? 'border-[#263D75] ring-2 ring-[#263D75]'
                    : 'border-[#263D75]/15 hover:border-[#263D75]/45'
                }`}
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={slide.src}
                    alt={locale === 'my' ? slide.altMy : slide.altEn}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="px-2.5 py-2 bg-[#FAF7F2] border-t border-[#263D75]/10">
                  <p className="text-xs font-semibold text-[#263D75] truncate">
                    {locale === 'my' ? slide.labelMy : slide.labelEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={locale === 'my' ? activeSlide.titleMy : activeSlide.titleEn}
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 bg-[#18264A]/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center gap-3"
          >
            <div className="w-full flex items-center justify-between text-[#FAF7F2]">
              <p className="text-sm font-medium truncate pr-4">
                {locale === 'my' ? activeSlide.titleMy : activeSlide.titleEn}
              </p>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FAF7F2]/15 text-[#FAF7F2] hover:bg-[#FAF7F2]/25 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <img
              src={activeSlide.src}
              alt={locale === 'my' ? activeSlide.altMy : activeSlide.altEn}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto rounded-2xl object-contain bg-[#F7F3EA]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
