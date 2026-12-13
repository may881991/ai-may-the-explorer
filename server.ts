import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  attachResourceFile,
  createCategory,
  createResource,
  getAdminAnalytics,
  getAdminFileForDownload,
  getPublishedResourceBySlug,
  getDownloadablePublishedFile,
  listAllResourcesForAdmin,
  listCategories,
  listPublishedResources,
  removeResourceFile,
  updateResource,
  updateResourceStatus,
  type UpsertResourceInput,
} from './src/db/queries.ts';
import { ensureInitialDataSeeded } from './src/db/seed.ts';
import {
  MAX_UPLOAD_BYTES,
  sanitizeDownloadFilename,
  validateUploadedResourceFile,
} from './src/lib/file-validation.ts';
import {
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import type {
  IllustrationKey,
  Locale,
  ResourcePrompt,
  ResourceStatus,
  ResourceType,
} from './src/types/resource.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_TYPES: ResourceType[] = [
  'prompt_toolkit',
  'guide',
  'template',
  'checklist',
  'toolkit',
  'learning_pack',
];

const ALLOWED_STATUSES: ResourceStatus[] = ['draft', 'published', 'archived'];

const ALLOWED_ILLUSTRATIONS: IllustrationKey[] = [
  'featured_resume',
  'prompts_guides',
  'safety_productivity',
  'explorer_library',
];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function validatePrompts(raw: unknown): ResourcePrompt[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 30)
    .map((item, idx) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<
        string,
        unknown
      >;
      return {
        step: idx + 1,
        titleEn: String(obj['titleEn'] ?? '').trim().slice(0, 200),
        titleMy: String(obj['titleMy'] ?? '').trim().slice(0, 300),
        goalEn: String(obj['goalEn'] ?? '').trim().slice(0, 500),
        goalMy: String(obj['goalMy'] ?? '').trim().slice(0, 700),
        promptEn: String(obj['promptEn'] ?? '').trim().slice(0, 4000),
        promptMy: String(obj['promptMy'] ?? '').trim().slice(0, 5000),
        tipEn: obj['tipEn'] ? String(obj['tipEn']).trim().slice(0, 500) : undefined,
        tipMy: obj['tipMy'] ? String(obj['tipMy']).trim().slice(0, 700) : undefined,
      };
    })
    .filter((p) => p.titleEn.length > 0 || p.promptEn.length > 0);
}

function validateResourcePayload(
  body: Record<string, unknown>,
): { valid: true; data: UpsertResourceInput } | { valid: false; error: string } {
  const titleEn = String(body['titleEn'] ?? '').trim();
  const titleMy = String(body['titleMy'] ?? '').trim();
  const summaryEn = String(body['summaryEn'] ?? '').trim();
  const summaryMy = String(body['summaryMy'] ?? '').trim();
  const rawSlug = String(body['slug'] ?? titleEn);
  const slug = normalizeSlug(rawSlug);

  if (!titleEn || titleEn.length > 180) {
    return { valid: false, error: 'English title is required (max 180 chars).' };
  }
  if (!titleMy || titleMy.length > 260) {
    return { valid: false, error: 'Burmese title is required (max 260 chars).' };
  }
  if (!summaryEn || summaryEn.length > 600) {
    return {
      valid: false,
      error: 'English summary is required (max 600 chars).',
    };
  }
  if (!summaryMy || summaryMy.length > 900) {
    return {
      valid: false,
      error: 'Burmese summary is required (max 900 chars).',
    };
  }
  if (!slug || !SLUG_REGEX.test(slug)) {
    return {
      valid: false,
      error: 'Slug must contain lowercase letters, numbers, and hyphens only.',
    };
  }

  const categoryId = Number(body['categoryId']);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { valid: false, error: 'Please select a valid category.' };
  }

  const resourceType = String(body['resourceType'] ?? 'prompt_toolkit') as ResourceType;
  if (!ALLOWED_TYPES.includes(resourceType)) {
    return { valid: false, error: 'Invalid resource type.' };
  }

  const status = String(body['status'] ?? 'draft') as ResourceStatus;
  if (!ALLOWED_STATUSES.includes(status)) {
    return { valid: false, error: 'Invalid publication status.' };
  }

  const illustrationKey = String(
    body['illustrationKey'] ?? 'featured_resume',
  ) as IllustrationKey;
  if (!ALLOWED_ILLUSTRATIONS.includes(illustrationKey)) {
    return { valid: false, error: 'Invalid illustration selection.' };
  }

  return {
    valid: true,
    data: {
      slug,
      categoryId,
      resourceType,
      status,
      isFeatured: Boolean(body['isFeatured']),
      titleEn,
      titleMy,
      summaryEn,
      summaryMy,
      bodyEn: String(body['bodyEn'] ?? '').trim().slice(0, 12000),
      bodyMy: String(body['bodyMy'] ?? '').trim().slice(0, 15000),
      prompts: validatePrompts(body['prompts']),
      responsibleAiNoteEn: String(body['responsibleAiNoteEn'] ?? '')
        .trim()
        .slice(0, 2000),
      responsibleAiNoteMy: String(body['responsibleAiNoteMy'] ?? '')
        .trim()
        .slice(0, 3000),
      illustrationKey,
    },
  };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '2mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Lazy seed middleware on first API call (no eager startup DB probes)
  const ensureSeededMiddleware = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await ensureInitialDataSeeded();
      next();
    } catch (error) {
      console.error('Database initialization error:', error);
      res
        .status(503)
        .json({ error: 'Resources database is temporarily unavailable.' });
    }
  };

  // ---------------- Public Resource APIs ----------------

  app.get('/api/categories', ensureSeededMiddleware, async (_req, res) => {
    try {
      const items = await listCategories(true);
      res.json({ categories: items });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load categories.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/resources', ensureSeededMiddleware, async (req, res) => {
    try {
      const search =
        typeof req.query['search'] === 'string' ? req.query['search'] : undefined;
      const categorySlug =
        typeof req.query['category'] === 'string'
          ? req.query['category']
          : undefined;
      const type =
        typeof req.query['type'] === 'string' ? req.query['type'] : undefined;

      const items = await listPublishedResources({
        search,
        categorySlug,
        type,
      });
      res.json({ resources: items });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load resources.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/resources/:slug', ensureSeededMiddleware, async (req, res) => {
    try {
      const slug = String(req.params['slug'] ?? '').trim().toLowerCase();
      if (!slug || !SLUG_REGEX.test(slug)) {
        res.status(404).json({ error: 'Resource not found.' });
        return;
      }

      const resource = await getPublishedResourceBySlug(slug);
      if (!resource) {
        res.status(404).json({ error: 'Resource not found.' });
        return;
      }

      res.json({ resource });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load resource.';
      res.status(500).json({ error: message });
    }
  });

  app.get(
    '/api/resources/:slug/download',
    ensureSeededMiddleware,
    async (req, res) => {
      try {
        const slug = String(req.params['slug'] ?? '').trim().toLowerCase();
        if (!slug || !SLUG_REGEX.test(slug)) {
          res.status(404).json({ error: 'Download file not found.' });
          return;
        }
        const localeParam =
          req.query['locale'] === 'my' ? ('my' as Locale) : ('en' as Locale);

        const file = await getDownloadablePublishedFile(slug, localeParam);
        if (!file) {
          res.status(404).json({
            error: 'No downloadable file is currently attached to this resource.',
          });
          return;
        }

        const safeName = sanitizeDownloadFilename(file.originalName);
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${safeName}"`,
        );
        res.setHeader('Content-Length', String(file.buffer.length));
        res.setHeader('Cache-Control', 'private, no-store');
        res.send(file.buffer);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Download failed.';
        res.status(500).json({ error: message });
      }
    },
  );

  // ---------------- Authenticated Account Check ----------------

  app.get(
    '/api/me',
    ensureSeededMiddleware,
    requireAuth,
    (req: AuthRequest, res) => {
      res.json({
        user: {
          uid: req.dbUser!.uid,
          email: req.dbUser!.email,
          displayName: req.dbUser!.displayName,
          role: req.dbUser!.role,
        },
      });
    },
  );

  // ---------------- Founder Admin APIs ----------------

  app.get(
    '/api/admin/resources',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const [allResources, allCategories, analytics] = await Promise.all([
          listAllResourcesForAdmin(),
          listCategories(true),
          getAdminAnalytics(),
        ]);
        res.json({
          resources: allResources,
          categories: allCategories,
          analytics,
        });
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to load admin dashboard data.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.post(
    '/api/admin/resources',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const validation = validateResourcePayload(req.body ?? {});
        if (!validation.valid) {
          res.status(400).json({ error: validation.error });
          return;
        }
        const created = await createResource(validation.data);
        res.status(201).json({ resource: created });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to create resource.';
        const status = message.includes('slug') ? 409 : 500;
        res.status(status).json({ error: message });
      }
    },
  );

  app.put(
    '/api/admin/resources/:id',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params['id']);
        if (!Number.isInteger(id) || id <= 0) {
          res.status(400).json({ error: 'Invalid resource ID.' });
          return;
        }
        const validation = validateResourcePayload(req.body ?? {});
        if (!validation.valid) {
          res.status(400).json({ error: validation.error });
          return;
        }
        const updated = await updateResource(id, validation.data);
        if (!updated) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        res.json({ resource: updated });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to update resource.';
        const status = message.includes('slug') ? 409 : 500;
        res.status(status).json({ error: message });
      }
    },
  );

  app.patch(
    '/api/admin/resources/:id/status',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params['id']);
        const status = String(req.body?.status ?? '') as ResourceStatus;
        if (!Number.isInteger(id) || id <= 0) {
          res.status(400).json({ error: 'Invalid resource ID.' });
          return;
        }
        if (!ALLOWED_STATUSES.includes(status)) {
          res.status(400).json({ error: 'Invalid publication status.' });
          return;
        }
        const updated = await updateResourceStatus(id, status);
        if (!updated) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        res.json({ resource: updated });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to change status.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.post(
    '/api/admin/resources/:id/file',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    (req, res, next) => {
      upload.single('file')(req, res, (err: unknown) => {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res
              .status(400)
              .json({ error: 'File exceeds the 10 MB upload limit.' });
            return;
          }
          res.status(400).json({ error: `Upload error: ${err.message}` });
          return;
        }
        if (err) {
          res.status(400).json({ error: 'Could not process uploaded file.' });
          return;
        }
        next();
      });
    },
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params['id']);
        if (!Number.isInteger(id) || id <= 0) {
          res.status(400).json({ error: 'Invalid resource ID.' });
          return;
        }
        const uploaded = req.file;
        if (!uploaded) {
          res.status(400).json({ error: 'Please select a file to upload.' });
          return;
        }

        const validation = validateUploadedResourceFile(
          uploaded.originalname,
          uploaded.mimetype,
          uploaded.buffer,
        );
        if (!validation.valid) {
          res.status(400).json({ error: validation.error });
          return;
        }

        const updated = await attachResourceFile({
          resourceId: id,
          originalName: validation.safeFilename!,
          mimeType: validation.canonicalMimeType!,
          fileExtension: validation.extension!,
          sizeBytes: uploaded.buffer.length,
          buffer: uploaded.buffer,
          uploadedByUid: req.user!.uid,
        });

        if (!updated) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }

        res.json({ resource: updated });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to store file.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.delete(
    '/api/admin/resources/:id/file',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params['id']);
        if (!Number.isInteger(id) || id <= 0) {
          res.status(400).json({ error: 'Invalid resource ID.' });
          return;
        }
        const updated = await removeResourceFile(id);
        if (!updated) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        res.json({ resource: updated });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to remove file.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.get(
    '/api/admin/resources/:id/file/preview',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params['id']);
        if (!Number.isInteger(id) || id <= 0) {
          res.status(400).json({ error: 'Invalid resource ID.' });
          return;
        }
        const file = await getAdminFileForDownload(id);
        if (!file) {
          res.status(404).json({ error: 'No file attached to this resource.' });
          return;
        }
        const safeName = sanitizeDownloadFilename(file.originalName);
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${safeName}"`,
        );
        res.setHeader('Content-Length', String(file.buffer.length));
        res.setHeader('Cache-Control', 'private, no-store');
        res.send(file.buffer);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to preview file.';
        res.status(500).json({ error: message });
      }
    },
  );

  app.post(
    '/api/admin/categories',
    ensureSeededMiddleware,
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const nameEn = String(req.body?.nameEn ?? '').trim();
        const nameMy = String(req.body?.nameMy ?? '').trim();
        const descriptionEn = String(req.body?.descriptionEn ?? '').trim();
        const descriptionMy = String(req.body?.descriptionMy ?? '').trim();
        const slug = normalizeSlug(String(req.body?.slug ?? nameEn));
        const sortOrder = Number(req.body?.sortOrder ?? 10);

        if (!nameEn || !nameMy || !slug || !SLUG_REGEX.test(slug)) {
          res.status(400).json({
            error:
              'English name, Burmese name, and a valid URL slug are required.',
          });
          return;
        }

        const created = await createCategory({
          slug,
          nameEn: nameEn.slice(0, 120),
          nameMy: nameMy.slice(0, 180),
          descriptionEn: descriptionEn.slice(0, 400),
          descriptionMy: descriptionMy.slice(0, 600),
          sortOrder: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 10,
        });
        res.status(201).json({ category: created });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to create category.';
        const status = message.includes('slug') ? 409 : 500;
        res.status(status).json({ error: message });
      }
    },
  );

  // Ensure unmatched /api/* routes always return JSON, never HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ---------------- Frontend Serving (Vite dev / Static prod) ----------------

  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env['PORT'] ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`May The Explorer server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
