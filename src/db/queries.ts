import { and, asc, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  downloadEvents,
  resourceFiles,
  resources,
  users,
} from './schema.ts';
import type {
  AdminAnalyticsDTO,
  CategoryDTO,
  IllustrationKey,
  Locale,
  ResourceDTO,
  ResourcePrompt,
  ResourceStatus,
  ResourceType,
} from '../types/resource.ts';

const FOUNDER_EMAIL = 'may.wytu@gmail.com';

function isConfiguredAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === FOUNDER_EMAIL) return true;
  const envList = (process.env['ADMIN_EMAILS'] ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return envList.includes(normalized);
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName: string | null = null,
) {
  try {
    const isAdminEmail = isConfiguredAdminEmail(email);

    // Check if any admin already exists; if not, bootstrap the founder/first signed-in user
    let initialRole: 'admin' | 'member' = isAdminEmail ? 'admin' : 'member';
    if (!isAdminEmail) {
      const existingAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.role, 'admin'))
        .limit(1);
      if (existingAdmins.length === 0) {
        initialRole = 'admin';
      }
    }

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    const targetRole =
      isAdminEmail
        ? 'admin'
        : existing[0]?.role ?? initialRole;

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName,
        role: targetRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName,
          ...(isAdminEmail ? { role: 'admin' } : {}),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to verify account right now. Please try again.', {
      cause: error,
    });
  }
}

function mapResourceRow(row: {
  resource: typeof resources.$inferSelect;
  category: typeof categories.$inferSelect;
  file: {
    id: number;
    originalName: string;
    mimeType: string;
    fileExtension: string;
    sizeBytes: number;
    uploadedAt: Date;
  } | null;
}): ResourceDTO {
  return {
    id: row.resource.id,
    slug: row.resource.slug,
    categoryId: row.resource.categoryId,
    category: {
      id: row.category.id,
      slug: row.category.slug,
      nameEn: row.category.nameEn,
      nameMy: row.category.nameMy,
      descriptionEn: row.category.descriptionEn,
      descriptionMy: row.category.descriptionMy,
      sortOrder: row.category.sortOrder,
    },
    resourceType: row.resource.resourceType as ResourceType,
    status: row.resource.status as ResourceStatus,
    isFeatured: row.resource.isFeatured,
    titleEn: row.resource.titleEn,
    titleMy: row.resource.titleMy,
    summaryEn: row.resource.summaryEn,
    summaryMy: row.resource.summaryMy,
    bodyEn: row.resource.bodyEn,
    bodyMy: row.resource.bodyMy,
    prompts: Array.isArray(row.resource.promptsJson)
      ? row.resource.promptsJson
      : [],
    responsibleAiNoteEn: row.resource.responsibleAiNoteEn,
    responsibleAiNoteMy: row.resource.responsibleAiNoteMy,
    illustrationKey: (row.resource.illustrationKey ||
      'featured_resume') as IllustrationKey,
    downloadCount: row.resource.downloadCount,
    file: row.file
      ? {
          id: row.file.id,
          originalName: row.file.originalName,
          mimeType: row.file.mimeType,
          fileExtension: row.file.fileExtension,
          sizeBytes: row.file.sizeBytes,
          uploadedAt: row.file.uploadedAt.toISOString(),
        }
      : null,
    publishedAt: row.resource.publishedAt
      ? row.resource.publishedAt.toISOString()
      : null,
    createdAt: row.resource.createdAt.toISOString(),
    updatedAt: row.resource.updatedAt.toISOString(),
  };
}

export async function listCategories(
  includeCounts = true,
): Promise<CategoryDTO[]> {
  try {
    const cats = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.id));

    if (!includeCounts) {
      return cats.map((c) => ({
        id: c.id,
        slug: c.slug,
        nameEn: c.nameEn,
        nameMy: c.nameMy,
        descriptionEn: c.descriptionEn,
        descriptionMy: c.descriptionMy,
        sortOrder: c.sortOrder,
      }));
    }

    const counts = await db
      .select({
        categoryId: resources.categoryId,
        count: sql<number>`count(*)::int`,
      })
      .from(resources)
      .where(eq(resources.status, 'published'))
      .groupBy(resources.categoryId);

    const countMap = new Map<number, number>();
    for (const row of counts) {
      countMap.set(row.categoryId, row.count);
    }

    return cats.map((c) => ({
      id: c.id,
      slug: c.slug,
      nameEn: c.nameEn,
      nameMy: c.nameMy,
      descriptionEn: c.descriptionEn,
      descriptionMy: c.descriptionMy,
      sortOrder: c.sortOrder,
      publishedCount: countMap.get(c.id) ?? 0,
    }));
  } catch (error) {
    console.error('Failed to list categories:', error);
    throw new Error('Could not load resource categories.', { cause: error });
  }
}

export async function listPublishedResources(filters?: {
  search?: string;
  categorySlug?: string;
  type?: string;
}): Promise<ResourceDTO[]> {
  try {
    const conditions = [eq(resources.status, 'published')];

    if (filters?.categorySlug && filters.categorySlug !== 'all') {
      conditions.push(eq(categories.slug, filters.categorySlug));
    }

    if (filters?.type && filters.type !== 'all') {
      conditions.push(eq(resources.resourceType, filters.type));
    }

    const search = filters?.search?.trim();
    if (search) {
      const pattern = `%${search}%`;
      const searchCond = or(
        ilike(resources.titleEn, pattern),
        ilike(resources.titleMy, pattern),
        ilike(resources.summaryEn, pattern),
        ilike(resources.summaryMy, pattern),
        ilike(resources.bodyEn, pattern),
        ilike(resources.bodyMy, pattern),
        ilike(categories.nameEn, pattern),
        ilike(categories.nameMy, pattern),
      );
      if (searchCond) conditions.push(searchCond);
    }

    const rows = await db
      .select({
        resource: resources,
        category: categories,
        file: {
          id: resourceFiles.id,
          originalName: resourceFiles.originalName,
          mimeType: resourceFiles.mimeType,
          fileExtension: resourceFiles.fileExtension,
          sizeBytes: resourceFiles.sizeBytes,
          uploadedAt: resourceFiles.uploadedAt,
        },
      })
      .from(resources)
      .innerJoin(categories, eq(resources.categoryId, categories.id))
      .leftJoin(resourceFiles, eq(resourceFiles.resourceId, resources.id))
      .where(and(...conditions))
      .orderBy(
        desc(resources.isFeatured),
        desc(resources.publishedAt),
        desc(resources.createdAt),
      );

    return rows.map((row) =>
      mapResourceRow({
        resource: row.resource,
        category: row.category,
        file: row.file?.id ? row.file : null,
      }),
    );
  } catch (error) {
    console.error('Failed to list published resources:', error);
    throw new Error('Could not load resources right now.', { cause: error });
  }
}

export async function getPublishedResourceBySlug(
  slug: string,
): Promise<ResourceDTO | null> {
  try {
    const rows = await db
      .select({
        resource: resources,
        category: categories,
        file: {
          id: resourceFiles.id,
          originalName: resourceFiles.originalName,
          mimeType: resourceFiles.mimeType,
          fileExtension: resourceFiles.fileExtension,
          sizeBytes: resourceFiles.sizeBytes,
          uploadedAt: resourceFiles.uploadedAt,
        },
      })
      .from(resources)
      .innerJoin(categories, eq(resources.categoryId, categories.id))
      .leftJoin(resourceFiles, eq(resourceFiles.resourceId, resources.id))
      .where(
        and(eq(resources.slug, slug), eq(resources.status, 'published')),
      )
      .limit(1);

    if (!rows[0]) return null;
    return mapResourceRow({
      resource: rows[0].resource,
      category: rows[0].category,
      file: rows[0].file?.id ? rows[0].file : null,
    });
  } catch (error) {
    console.error('Failed to fetch resource by slug:', error);
    throw new Error('Could not load resource details.', { cause: error });
  }
}

export async function getDownloadablePublishedFile(
  slug: string,
  locale: Locale,
): Promise<{
  originalName: string;
  mimeType: string;
  buffer: Buffer;
} | null> {
  try {
    const rows = await db
      .select({
        resourceId: resources.id,
        status: resources.status,
        file: resourceFiles,
      })
      .from(resources)
      .innerJoin(resourceFiles, eq(resourceFiles.resourceId, resources.id))
      .where(
        and(eq(resources.slug, slug), eq(resources.status, 'published')),
      )
      .limit(1);

    const row = rows[0];
    if (!row || !row.file) return null;

    // Privacy-first tracking: only resourceId, locale, timestamp (no IP, no UA, no PII)
    await db.transaction(async (tx) => {
      await tx.insert(downloadEvents).values({
        resourceId: row.resourceId,
        locale: locale === 'my' ? 'my' : 'en',
      });
      await tx
        .update(resources)
        .set({
          downloadCount: sql`${resources.downloadCount} + 1`,
        })
        .where(eq(resources.id, row.resourceId));
    });

    return {
      originalName: row.file.originalName,
      mimeType: row.file.mimeType,
      buffer: Buffer.from(row.file.fileDataBase64, 'base64'),
    };
  } catch (error) {
    console.error('Failed to serve resource download:', error);
    throw new Error('Unable to prepare the download file right now.', {
      cause: error,
    });
  }
}

export async function listAllResourcesForAdmin(): Promise<ResourceDTO[]> {
  try {
    const rows = await db
      .select({
        resource: resources,
        category: categories,
        file: {
          id: resourceFiles.id,
          originalName: resourceFiles.originalName,
          mimeType: resourceFiles.mimeType,
          fileExtension: resourceFiles.fileExtension,
          sizeBytes: resourceFiles.sizeBytes,
          uploadedAt: resourceFiles.uploadedAt,
        },
      })
      .from(resources)
      .innerJoin(categories, eq(resources.categoryId, categories.id))
      .leftJoin(resourceFiles, eq(resourceFiles.resourceId, resources.id))
      .orderBy(desc(resources.updatedAt), desc(resources.id));

    return rows.map((row) =>
      mapResourceRow({
        resource: row.resource,
        category: row.category,
        file: row.file?.id ? row.file : null,
      }),
    );
  } catch (error) {
    console.error('Failed to list admin resources:', error);
    throw new Error('Could not load resources for admin.', { cause: error });
  }
}

export async function getAdminAnalytics(): Promise<AdminAnalyticsDTO> {
  try {
    const statusCounts = await db
      .select({
        status: resources.status,
        count: sql<number>`count(*)::int`,
        downloads: sql<number>`coalesce(sum(${resources.downloadCount}), 0)::int`,
      })
      .from(resources)
      .groupBy(resources.status);

    let totalPublished = 0;
    let totalDrafts = 0;
    let totalArchived = 0;
    let totalDownloads = 0;

    for (const row of statusCounts) {
      totalDownloads += row.downloads;
      if (row.status === 'published') totalPublished = row.count;
      else if (row.status === 'draft') totalDrafts = row.count;
      else if (row.status === 'archived') totalArchived = row.count;
    }

    const localeCounts = await db
      .select({
        locale: downloadEvents.locale,
        count: sql<number>`count(*)::int`,
      })
      .from(downloadEvents)
      .groupBy(downloadEvents.locale);

    const downloadsByLocale = { en: 0, my: 0 };
    for (const row of localeCounts) {
      if (row.locale === 'my') downloadsByLocale.my = row.count;
      else downloadsByLocale.en += row.count;
    }

    return {
      totalPublished,
      totalDrafts,
      totalArchived,
      totalDownloads,
      downloadsByLocale,
    };
  } catch (error) {
    console.error('Failed to load admin analytics:', error);
    throw new Error('Could not load download analytics.', { cause: error });
  }
}

export interface UpsertResourceInput {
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

export async function createResource(
  input: UpsertResourceInput,
): Promise<ResourceDTO> {
  try {
    const now = new Date();
    const created = await db.transaction(async (tx) => {
      if (input.isFeatured) {
        await tx
          .update(resources)
          .set({ isFeatured: false, updatedAt: now })
          .where(eq(resources.isFeatured, true));
      }

      const [inserted] = await tx
        .insert(resources)
        .values({
          slug: input.slug,
          categoryId: input.categoryId,
          resourceType: input.resourceType,
          status: input.status,
          isFeatured: input.isFeatured,
          titleEn: input.titleEn,
          titleMy: input.titleMy,
          summaryEn: input.summaryEn,
          summaryMy: input.summaryMy,
          bodyEn: input.bodyEn,
          bodyMy: input.bodyMy,
          promptsJson: input.prompts,
          responsibleAiNoteEn: input.responsibleAiNoteEn,
          responsibleAiNoteMy: input.responsibleAiNoteMy,
          illustrationKey: input.illustrationKey,
          publishedAt: input.status === 'published' ? now : null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      return inserted;
    });

    const full = await getAdminResourceById(created.id);
    if (!full) throw new Error('Created resource could not be loaded.');
    return full;
  } catch (error: unknown) {
    console.error('Failed to create resource:', error);
    const pgCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code)
        : '';
    if (pgCode === '23505') {
      throw new Error('A resource with this URL slug already exists.', {
        cause: error,
      });
    }
    throw new Error('Could not create resource.', { cause: error });
  }
}

export async function getAdminResourceById(
  id: number,
): Promise<ResourceDTO | null> {
  try {
    const rows = await db
      .select({
        resource: resources,
        category: categories,
        file: {
          id: resourceFiles.id,
          originalName: resourceFiles.originalName,
          mimeType: resourceFiles.mimeType,
          fileExtension: resourceFiles.fileExtension,
          sizeBytes: resourceFiles.sizeBytes,
          uploadedAt: resourceFiles.uploadedAt,
        },
      })
      .from(resources)
      .innerJoin(categories, eq(resources.categoryId, categories.id))
      .leftJoin(resourceFiles, eq(resourceFiles.resourceId, resources.id))
      .where(eq(resources.id, id))
      .limit(1);

    if (!rows[0]) return null;
    return mapResourceRow({
      resource: rows[0].resource,
      category: rows[0].category,
      file: rows[0].file?.id ? rows[0].file : null,
    });
  } catch (error) {
    console.error('Failed to fetch resource by ID:', error);
    throw new Error('Could not load resource.', { cause: error });
  }
}

export async function updateResource(
  id: number,
  input: UpsertResourceInput,
): Promise<ResourceDTO | null> {
  try {
    const now = new Date();
    const updated = await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(resources)
        .where(eq(resources.id, id))
        .limit(1);

      if (!existing[0]) return null;

      if (input.isFeatured) {
        await tx
          .update(resources)
          .set({ isFeatured: false, updatedAt: now })
          .where(eq(resources.isFeatured, true));
      }

      const publishedAt =
        input.status === 'published'
          ? existing[0].publishedAt ?? now
          : existing[0].publishedAt;

      const [row] = await tx
        .update(resources)
        .set({
          slug: input.slug,
          categoryId: input.categoryId,
          resourceType: input.resourceType,
          status: input.status,
          isFeatured: input.isFeatured,
          titleEn: input.titleEn,
          titleMy: input.titleMy,
          summaryEn: input.summaryEn,
          summaryMy: input.summaryMy,
          bodyEn: input.bodyEn,
          bodyMy: input.bodyMy,
          promptsJson: input.prompts,
          responsibleAiNoteEn: input.responsibleAiNoteEn,
          responsibleAiNoteMy: input.responsibleAiNoteMy,
          illustrationKey: input.illustrationKey,
          publishedAt,
          updatedAt: now,
        })
        .where(eq(resources.id, id))
        .returning();

      return row;
    });

    if (!updated) return null;
    return await getAdminResourceById(updated.id);
  } catch (error: unknown) {
    console.error('Failed to update resource:', error);
    const pgCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code)
        : '';
    if (pgCode === '23505') {
      throw new Error('Another resource already uses this URL slug.', {
        cause: error,
      });
    }
    throw new Error('Could not update resource.', { cause: error });
  }
}

export async function updateResourceStatus(
  id: number,
  status: ResourceStatus,
): Promise<ResourceDTO | null> {
  try {
    const now = new Date();
    const existing = await db
      .select()
      .from(resources)
      .where(eq(resources.id, id))
      .limit(1);
    if (!existing[0]) return null;

    await db
      .update(resources)
      .set({
        status,
        publishedAt:
          status === 'published'
            ? existing[0].publishedAt ?? now
            : existing[0].publishedAt,
        isFeatured: status === 'archived' ? false : existing[0].isFeatured,
        updatedAt: now,
      })
      .where(eq(resources.id, id));

    return await getAdminResourceById(id);
  } catch (error) {
    console.error('Failed to update resource status:', error);
    throw new Error('Could not update publication status.', { cause: error });
  }
}

export async function attachResourceFile(params: {
  resourceId: number;
  originalName: string;
  mimeType: string;
  fileExtension: string;
  sizeBytes: number;
  buffer: Buffer;
  uploadedByUid: string;
}): Promise<ResourceDTO | null> {
  try {
    const existing = await db
      .select({ id: resources.id })
      .from(resources)
      .where(eq(resources.id, params.resourceId))
      .limit(1);
    if (!existing[0]) return null;

    const base64 = params.buffer.toString('base64');
    const now = new Date();

    await db
      .insert(resourceFiles)
      .values({
        resourceId: params.resourceId,
        originalName: params.originalName,
        mimeType: params.mimeType,
        fileExtension: params.fileExtension,
        sizeBytes: params.sizeBytes,
        fileDataBase64: base64,
        uploadedByUid: params.uploadedByUid,
        uploadedAt: now,
      })
      .onConflictDoUpdate({
        target: resourceFiles.resourceId,
        set: {
          originalName: params.originalName,
          mimeType: params.mimeType,
          fileExtension: params.fileExtension,
          sizeBytes: params.sizeBytes,
          fileDataBase64: base64,
          uploadedByUid: params.uploadedByUid,
          uploadedAt: now,
        },
      });

    await db
      .update(resources)
      .set({ updatedAt: now })
      .where(eq(resources.id, params.resourceId));

    return await getAdminResourceById(params.resourceId);
  } catch (error) {
    console.error('Failed to attach resource file:', error);
    throw new Error('Could not store uploaded file.', { cause: error });
  }
}

export async function removeResourceFile(
  resourceId: number,
): Promise<ResourceDTO | null> {
  try {
    await db
      .delete(resourceFiles)
      .where(eq(resourceFiles.resourceId, resourceId));
    await db
      .update(resources)
      .set({ updatedAt: new Date() })
      .where(eq(resources.id, resourceId));
    return await getAdminResourceById(resourceId);
  } catch (error) {
    console.error('Failed to remove resource file:', error);
    throw new Error('Could not remove attached file.', { cause: error });
  }
}

export async function getAdminFileForDownload(
  resourceId: number,
): Promise<{
  originalName: string;
  mimeType: string;
  buffer: Buffer;
} | null> {
  try {
    const rows = await db
      .select()
      .from(resourceFiles)
      .where(eq(resourceFiles.resourceId, resourceId))
      .limit(1);
    if (!rows[0]) return null;
    return {
      originalName: rows[0].originalName,
      mimeType: rows[0].mimeType,
      buffer: Buffer.from(rows[0].fileDataBase64, 'base64'),
    };
  } catch (error) {
    console.error('Failed to load admin preview file:', error);
    throw new Error('Could not download file preview.', { cause: error });
  }
}

export async function createCategory(input: {
  slug: string;
  nameEn: string;
  nameMy: string;
  descriptionEn: string;
  descriptionMy: string;
  sortOrder: number;
}): Promise<CategoryDTO> {
  try {
    const [row] = await db
      .insert(categories)
      .values(input)
      .returning();
    return {
      id: row.id,
      slug: row.slug,
      nameEn: row.nameEn,
      nameMy: row.nameMy,
      descriptionEn: row.descriptionEn,
      descriptionMy: row.descriptionMy,
      sortOrder: row.sortOrder,
      publishedCount: 0,
    };
  } catch (error: unknown) {
    console.error('Failed to create category:', error);
    const pgCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code)
        : '';
    if (pgCode === '23505') {
      throw new Error('A category with this slug already exists.', {
        cause: error,
      });
    }
    throw new Error('Could not create category.', { cause: error });
  }
}
