import path from 'path';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export interface ApprovedFileType {
  ext: string;
  mimes: string[];
  magicBytes?: number[];
}

export const APPROVED_FILE_TYPES: ApprovedFileType[] = [
  {
    ext: '.pdf',
    mimes: ['application/pdf'],
    magicBytes: [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  },
  {
    ext: '.docx',
    mimes: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/zip',
      'application/octet-stream',
    ],
    magicBytes: [0x50, 0x4b, 0x03, 0x04], // PK..
  },
  {
    ext: '.doc',
    mimes: ['application/msword', 'application/octet-stream'],
    magicBytes: [0xd0, 0xcf, 0x11, 0xe0], // OLE2
  },
  {
    ext: '.xlsx',
    mimes: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/zip',
      'application/octet-stream',
    ],
    magicBytes: [0x50, 0x4b, 0x03, 0x04],
  },
  {
    ext: '.pptx',
    mimes: [
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/zip',
      'application/octet-stream',
    ],
    magicBytes: [0x50, 0x4b, 0x03, 0x04],
  },
  {
    ext: '.zip',
    mimes: ['application/zip', 'application/x-zip-compressed'],
    magicBytes: [0x50, 0x4b, 0x03, 0x04],
  },
  {
    ext: '.txt',
    mimes: ['text/plain'],
  },
  {
    ext: '.md',
    mimes: ['text/markdown', 'text/plain', 'application/octet-stream'],
  },
  {
    ext: '.csv',
    mimes: ['text/csv', 'application/vnd.ms-excel', 'text/plain'],
  },
];

export const CANONICAL_MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx':
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.xlsx':
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx':
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
};

export function sanitizeDownloadFilename(rawName: string): string {
  const base = path.basename(rawName).trim();
  const safe = base
    .replace(/[^\w.\-() ]+/g, '_')
    .replace(/\s+/g, '-')
    .replace(/\.{2,}/g, '.')
    .slice(0, 140);
  return safe || 'resource-file';
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  extension?: string;
  canonicalMimeType?: string;
  safeFilename?: string;
}

export function validateUploadedResourceFile(
  originalName: string,
  mimeType: string,
  buffer: Buffer,
): FileValidationResult {
  if (!originalName || !buffer || buffer.length === 0) {
    return { valid: false, error: 'Uploaded file is empty.' };
  }

  if (buffer.length > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the maximum allowed size of 10 MB.',
    };
  }

  const ext = path.extname(originalName).toLowerCase();
  const rule = APPROVED_FILE_TYPES.find((t) => t.ext === ext);
  if (!rule) {
    return {
      valid: false,
      error: `Unsupported file type (${ext || 'unknown'}). Approved formats: PDF, DOCX, DOC, XLSX, PPTX, TXT, MD, CSV, ZIP.`,
    };
  }

  const normalizedMime = (mimeType || '').toLowerCase().split(';')[0].trim();
  if (normalizedMime && !rule.mimes.includes(normalizedMime)) {
    return {
      valid: false,
      error: `File MIME type (${normalizedMime}) does not match extension ${ext}.`,
    };
  }

  if (rule.magicBytes) {
    if (buffer.length < rule.magicBytes.length) {
      return {
        valid: false,
        error: `Uploaded ${ext.toUpperCase()} file appears corrupted or incomplete.`,
      };
    }
    const matchesMagic = rule.magicBytes.every(
      (byte, index) => buffer[index] === byte,
    );
    if (!matchesMagic) {
      return {
        valid: false,
        error: `File signature check failed for ${ext.toUpperCase()}. Please upload a valid file.`,
      };
    }
  } else {
    // Plain-text formats must not contain NUL bytes (binary disguise check)
    const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
    if (sample.includes(0x00)) {
      return {
        valid: false,
        error: `Text file (${ext.toUpperCase()}) contains invalid binary bytes.`,
      };
    }
  }

  return {
    valid: true,
    extension: ext.slice(1).toUpperCase(),
    canonicalMimeType: CANONICAL_MIME_BY_EXT[ext] ?? 'application/octet-stream',
    safeFilename: sanitizeDownloadFilename(originalName),
  };
}
