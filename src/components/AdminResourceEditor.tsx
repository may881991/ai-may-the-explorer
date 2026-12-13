import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type {
  CategoryDTO,
  IllustrationKey,
  ResourceDTO,
  ResourcePrompt,
  ResourceStatus,
  ResourceType,
} from '../types/resource.ts';
import { useLocale } from '../lib/i18n.tsx';
import { RESOURCE_ILLUSTRATIONS } from '../lib/illustrations.ts';

export interface ResourceFormPayload {
  slug: string;
  categoryId: number;
  resourceType: ResourceType;
  status: ResourceStatus;
  isFeatured: boolean;
  titleEn: string;
  titleMy: string;
  summaryEn: string;
  summaryMy: string;
  bodyEn: string;
  bodyMy: string;
  prompts: ResourcePrompt[];
  responsibleAiNoteEn: string;
  responsibleAiNoteMy: string;
  illustrationKey: IllustrationKey;
}

interface AdminResourceEditorProps {
  initial: ResourceDTO | null;
  categories: CategoryDTO[];
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (payload: ResourceFormPayload) => Promise<void>;
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

const RESOURCE_TYPES: ResourceType[] = [
  'prompt_toolkit',
  'guide',
  'template',
  'checklist',
  'toolkit',
  'learning_pack',
];

const ILLUSTRATION_KEYS: IllustrationKey[] = [
  'featured_resume',
  'prompts_guides',
  'safety_productivity',
  'explorer_library',
];

export function AdminResourceEditor({
  initial,
  categories,
  saving,
  error,
  onCancel,
  onSubmit,
}: AdminResourceEditorProps) {
  const { t } = useLocale();

  const [titleEn, setTitleEn] = useState(initial?.titleEn ?? '');
  const [titleMy, setTitleMy] = useState(initial?.titleMy ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugEdited, setSlugEdited] = useState(Boolean(initial));
  const [categoryId, setCategoryId] = useState<number>(
    initial?.categoryId ?? categories[0]?.id ?? 1,
  );
  const [resourceType, setResourceType] = useState<ResourceType>(
    initial?.resourceType ?? 'prompt_toolkit',
  );
  const [status, setStatus] = useState<ResourceStatus>(
    initial?.status ?? 'draft',
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initial?.isFeatured ?? false,
  );
  const [illustrationKey, setIllustrationKey] = useState<IllustrationKey>(
    initial?.illustrationKey ?? 'featured_resume',
  );
  const [summaryEn, setSummaryEn] = useState(initial?.summaryEn ?? '');
  const [summaryMy, setSummaryMy] = useState(initial?.summaryMy ?? '');
  const [bodyEn, setBodyEn] = useState(initial?.bodyEn ?? '');
  const [bodyMy, setBodyMy] = useState(initial?.bodyMy ?? '');
  const [responsibleAiNoteEn, setResponsibleAiNoteEn] = useState(
    initial?.responsibleAiNoteEn ??
      'Always review and verify AI-generated content for accuracy, and avoid entering unnecessary sensitive personal or confidential information into AI tools.',
  );
  const [responsibleAiNoteMy, setResponsibleAiNoteMy] = useState(
    initial?.responsibleAiNoteMy ??
      'AI ထုတ်ပေးသော အချက်အလက်တိုင်းကို မှန်ကန်မှုရှိမရှိ အမြဲကိုယ်တိုင်စစ်ဆေးပါ။ မလိုအပ်သော ကိုယ်ရေးကိုယ်တာနှင့် လျှို့ဝှက်အချက်အလက်များကို AI ထဲသို့ မထည့်ပါနှင့်။',
  );
  const [prompts, setPrompts] = useState<ResourcePrompt[]>(
    initial?.prompts ?? [],
  );

  const handleTitleEnChange = (next: string) => {
    setTitleEn(next);
    if (!slugEdited) {
      setSlug(slugify(next));
    }
  };

  const handleAddPrompt = () => {
    setPrompts((prev) => [
      ...prev,
      {
        step: prev.length + 1,
        titleEn: '',
        titleMy: '',
        goalEn: '',
        goalMy: '',
        promptEn: '',
        promptMy: '',
        tipEn: '',
        tipMy: '',
      },
    ]);
  };

  const handleUpdatePrompt = (
    idx: number,
    field: keyof ResourcePrompt,
    value: string,
  ) => {
    setPrompts((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  };

  const handleRemovePrompt = (idx: number) => {
    setPrompts((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((item, newIdx) => ({ ...item, step: newIdx + 1 })),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      slug: slugify(slug || titleEn),
      categoryId,
      resourceType,
      status,
      isFeatured,
      titleEn: titleEn.trim(),
      titleMy: titleMy.trim(),
      summaryEn: summaryEn.trim(),
      summaryMy: summaryMy.trim(),
      bodyEn: bodyEn.trim(),
      bodyMy: bodyMy.trim(),
      prompts: prompts.map((p, idx) => ({ ...p, step: idx + 1 })),
      responsibleAiNoteEn: responsibleAiNoteEn.trim(),
      responsibleAiNoteMy: responsibleAiNoteMy.trim(),
      illustrationKey,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/15 p-6 sm:p-8 space-y-8"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#263D75]/12">
        <h2 className="font-display text-2xl font-bold text-[#263D75]">
          {initial ? t.admin.editResource : t.admin.newResource}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          aria-label={t.admin.cancel}
          className="p-2 rounded-lg text-[#263D75]/70 hover:text-[#263D75] hover:bg-[#263D75]/8 cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-[#E58A49]/15 border border-[#9E4E16]/30 px-4 py-3 text-sm text-[#7A380C]"
        >
          {error}
        </div>
      )}

      {/* Core Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Title (English) *
          </label>
          <input
            type="text"
            required
            value={titleEn}
            onChange={(e) => handleTitleEnChange(e.target.value)}
            placeholder="e.g. Your Resume, Reimagined with AI"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Title (Burmese / မြန်မာ) *
          </label>
          <input
            type="text"
            required
            value={titleMy}
            onChange={(e) => setTitleMy(e.target.value)}
            placeholder="မြန်မာဘာသာ ခေါင်းစဉ်"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            URL Slug (/resources/...) *
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(e.target.value);
            }}
            placeholder="your-resume-reimagined-with-ai"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] font-mono focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Category *
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nameEn} ({cat.nameMy})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Resource Type *
          </label>
          <select
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value as ResourceType)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          >
            {RESOURCE_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {t.resourceTypes[rt]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Publication Status *
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ResourceStatus)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          >
            <option value="draft">Draft (Hidden from public)</option>
            <option value="published">Published (Live in library)</option>
            <option value="archived">Archived (Hidden from public)</option>
          </select>
        </div>
      </div>

      {/* Featured & Illustration */}
      <div className="space-y-4 pt-2 border-t border-[#263D75]/10">
        <label className="inline-flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="w-4 h-4 rounded accent-[#263D75]"
          />
          <span className="text-sm font-medium text-[#263D75]">
            {t.admin.featuredToggle}
          </span>
        </label>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#263D75]">
            Cover Illustration
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ILLUSTRATION_KEYS.map((key) => {
              const item = RESOURCE_ILLUSTRATIONS[key];
              const selected = illustrationKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setIllustrationKey(key)}
                  className={`rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#263D75] ring-2 ring-[#263D75]'
                      : 'border-[#263D75]/15 hover:border-[#263D75]/40'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.labelEn}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <p className="px-2.5 py-1.5 text-xs font-medium text-[#263D75] truncate">
                    {item.labelEn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bilingual Summaries & Descriptions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#263D75]/10">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Summary (English) *
          </label>
          <textarea
            required
            rows={3}
            value={summaryEn}
            onChange={(e) => setSummaryEn(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Summary (Burmese / မြန်မာ) *
          </label>
          <textarea
            required
            rows={3}
            value={summaryMy}
            onChange={(e) => setSummaryMy(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Overview / Usage Guidance (English)
          </label>
          <textarea
            rows={3}
            value={bodyEn}
            onChange={(e) => setBodyEn(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Overview / Usage Guidance (Burmese)
          </label>
          <textarea
            rows={3}
            value={bodyMy}
            onChange={(e) => setBodyMy(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Responsible AI Reminder (English)
          </label>
          <textarea
            rows={3}
            value={responsibleAiNoteEn}
            onChange={(e) => setResponsibleAiNoteEn(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#263D75]">
            Responsible AI Reminder (Burmese)
          </label>
          <textarea
            rows={3}
            value={responsibleAiNoteMy}
            onChange={(e) => setResponsibleAiNoteMy(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#263D75]/20 text-sm text-[#18264A] focus:outline-none focus:border-[#263D75]"
          />
        </div>
      </div>

      {/* Dynamic Bilingual Prompt Steps */}
      <div className="space-y-4 pt-4 border-t border-[#263D75]/10">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-bold text-[#263D75]">
            {t.admin.promptsEditorTitle}
          </h3>
          <button
            type="button"
            onClick={handleAddPrompt}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#263D75]/20 bg-[#F5F0E8] text-xs font-semibold text-[#263D75] hover:bg-[#263D75]/6 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.admin.addPrompt}</span>
          </button>
        </div>

        {prompts.map((prompt, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-[#F5F0E8] border border-[#263D75]/12 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-[#9E4E16] tabular-nums">
                Prompt {String(idx + 1).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => handleRemovePrompt(idx)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#9E4E16] hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.admin.removePrompt}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={prompt.titleEn}
                onChange={(e) =>
                  handleUpdatePrompt(idx, 'titleEn', e.target.value)
                }
                placeholder="Step title (English)"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#263D75]/18 text-sm"
              />
              <input
                type="text"
                value={prompt.titleMy}
                onChange={(e) =>
                  handleUpdatePrompt(idx, 'titleMy', e.target.value)
                }
                placeholder="Step title (Burmese)"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#263D75]/18 text-sm"
              />
              <input
                type="text"
                value={prompt.goalEn}
                onChange={(e) =>
                  handleUpdatePrompt(idx, 'goalEn', e.target.value)
                }
                placeholder="Short goal (English)"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#263D75]/18 text-sm"
              />
              <input
                type="text"
                value={prompt.goalMy}
                onChange={(e) =>
                  handleUpdatePrompt(idx, 'goalMy', e.target.value)
                }
                placeholder="Short goal (Burmese)"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#263D75]/18 text-sm"
              />
              <textarea
                rows={4}
                value={prompt.promptEn}
                onChange={(e) =>
                  handleUpdatePrompt(idx, 'promptEn', e.target.value)
                }
                placeholder="Copy-ready prompt text (English)"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#263D75]/18 text-sm"
              />
              <textarea
                rows={4}
                value={prompt.promptMy}
                onChange={(e) =>
                  handleUpdatePrompt(idx, 'promptMy', e.target.value)
                }
                placeholder="Copy-ready prompt text (Burmese)"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#263D75]/18 text-sm"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Form Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#263D75]/12">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 min-h-[42px] rounded-xl border border-[#263D75]/20 text-sm font-medium text-[#263D75] hover:bg-[#263D75]/6 cursor-pointer"
        >
          {t.admin.cancel}
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 min-h-[42px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-semibold hover:bg-[#1E3160] disabled:opacity-60 cursor-pointer"
        >
          {saving ? t.admin.saving : t.admin.saveResource}
        </button>
      </div>
    </form>
  );
}
