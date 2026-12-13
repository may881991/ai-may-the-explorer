import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { ResourcePrompt } from '../types/resource.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('member'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameMy: text('name_my').notNull(),
  descriptionEn: text('description_en').notNull().default(''),
  descriptionMy: text('description_my').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const resources = pgTable('resources', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  categoryId: integer('category_id')
    .references(() => categories.id, { onDelete: 'restrict' })
    .notNull(),
  resourceType: text('resource_type').notNull().default('prompt_toolkit'),
  status: text('status').notNull().default('draft'),
  isFeatured: boolean('is_featured').notNull().default(false),
  titleEn: text('title_en').notNull(),
  titleMy: text('title_my').notNull(),
  summaryEn: text('summary_en').notNull(),
  summaryMy: text('summary_my').notNull(),
  bodyEn: text('body_en').notNull().default(''),
  bodyMy: text('body_my').notNull().default(''),
  promptsJson: jsonb('prompts_json')
    .$type<ResourcePrompt[]>()
    .notNull()
    .default([]),
  responsibleAiNoteEn: text('responsible_ai_note_en').notNull().default(''),
  responsibleAiNoteMy: text('responsible_ai_note_my').notNull().default(''),
  illustrationKey: text('illustration_key').notNull().default('featured_resume'),
  downloadCount: integer('download_count').notNull().default(0),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const resourceFiles = pgTable('resource_files', {
  id: serial('id').primaryKey(),
  resourceId: integer('resource_id')
    .references(() => resources.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  originalName: text('original_name').notNull(),
  mimeType: text('mime_type').notNull(),
  fileExtension: text('file_extension').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  fileDataBase64: text('file_data_base64').notNull(),
  uploadedByUid: text('uploaded_by_uid').notNull(),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
});

export const downloadEvents = pgTable('download_events', {
  id: serial('id').primaryKey(),
  resourceId: integer('resource_id')
    .references(() => resources.id, { onDelete: 'cascade' })
    .notNull(),
  locale: text('locale').notNull().default('en'),
  downloadedAt: timestamp('downloaded_at').defaultNow().notNull(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  resources: many(resources),
}));

export const resourcesRelations = relations(resources, ({ one, many }) => ({
  category: one(categories, {
    fields: [resources.categoryId],
    references: [categories.id],
  }),
  file: one(resourceFiles, {
    fields: [resources.id],
    references: [resourceFiles.resourceId],
  }),
  downloadEvents: many(downloadEvents),
}));

export const resourceFilesRelations = relations(resourceFiles, ({ one }) => ({
  resource: one(resources, {
    fields: [resourceFiles.resourceId],
    references: [resources.id],
  }),
}));

export const downloadEventsRelations = relations(downloadEvents, ({ one }) => ({
  resource: one(resources, {
    fields: [downloadEvents.resourceId],
    references: [resources.id],
  }),
}));
