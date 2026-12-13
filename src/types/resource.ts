export type Locale = 'en' | 'my';

export type ResourceStatus = 'draft' | 'published' | 'archived';

export type ResourceType =
  | 'prompt_toolkit'
  | 'guide'
  | 'template'
  | 'checklist'
  | 'toolkit'
  | 'learning_pack';

export type IllustrationKey =
  | 'featured_resume'
  | 'prompts_guides'
  | 'safety_productivity'
  | 'explorer_library';

export interface ResourcePrompt {
  step: number;
  titleEn: string;
  titleMy: string;
  goalEn: string;
  goalMy: string;
  promptEn: string;
  promptMy: string;
  tipEn?: string;
  tipMy?: string;
}

export interface CategoryDTO {
  id: number;
  slug: string;
  nameEn: string;
  nameMy: string;
  descriptionEn: string;
  descriptionMy: string;
  sortOrder: number;
  publishedCount?: number;
}

export interface ResourceFileMetaDTO {
  id: number;
  originalName: string;
  mimeType: string;
  fileExtension: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface ResourceDTO {
  id: number;
  slug: string;
  categoryId: number;
  category: CategoryDTO;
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
  downloadCount: number;
  file: ResourceFileMetaDTO | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAnalyticsDTO {
  totalPublished: number;
  totalDrafts: number;
  totalArchived: number;
  totalDownloads: number;
  downloadsByLocale: {
    en: number;
    my: number;
  };
}
