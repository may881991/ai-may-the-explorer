import { ShieldCheck } from 'lucide-react';
import { useLocale } from '../lib/i18n.tsx';

interface ResponsibleAiNoticeProps {
  noteEn: string;
  noteMy: string;
}

export function ResponsibleAiNotice({
  noteEn,
  noteMy,
}: ResponsibleAiNoticeProps) {
  const { locale, t } = useLocale();
  const note = locale === 'my' ? noteMy || noteEn : noteEn || noteMy;

  if (!note) return null;

  return (
    <aside
      aria-labelledby="responsible-ai-heading"
      className="rounded-2xl bg-[#B9C7B4]/28 border border-[#263D75]/15 p-6 sm:p-7"
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#263D75]/10 text-[#263D75] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h2
            id="responsible-ai-heading"
            className="font-display text-lg font-bold text-[#263D75]"
          >
            {t.detail.responsibleAiHeading}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#18264A]/85 leading-relaxed max-w-3xl">
            {note}
          </p>
        </div>
      </div>
    </aside>
  );
}
