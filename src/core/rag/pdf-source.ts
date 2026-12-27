import { extractText } from 'unpdf';
import { AgentError } from '../ai/errors';
import type { KnowledgeCategory, KnowledgeLanguage, KnowledgeVisibility } from '../db/schema';
import { normalizeDocumentText } from './chunker';
import type { DraftKnowledgeDocument } from './types';

export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const PDF_MAGIC_HEADER = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

export interface ParsePdfOptions {
  externalKey: string;
  title: string;
  category?: KnowledgeCategory;
  language?: KnowledgeLanguage;
  visibility?: KnowledgeVisibility;
  sourceUrl?: string;
}

/**
 * Validates raw PDF bytes using size caps and the `%PDF-` magic header before parsing.
 */
export function validatePdfBuffer(bytes: Uint8Array): void {
  if (bytes.byteLength === 0) {
    throw new AgentError('VALIDATION_ERROR', 'Uploaded PDF file is empty.');
  }
  if (bytes.byteLength > MAX_PDF_BYTES) {
    throw new AgentError('VALIDATION_ERROR', 'PDF file exceeds the 10 MB size limit.');
  }
  const hasMagic = PDF_MAGIC_HEADER.every((byte, idx) => bytes[idx] === byte);
  if (!hasMagic) {
    throw new AgentError('VALIDATION_ERROR', 'File does not appear to be a valid PDF document.');
  }
}

/**
 * Extracts text from a PDF file (e.g., CV, certificates, notes) in serverless runtimes using `unpdf`
 * and returns a structured `DraftKnowledgeDocument` ready for chunking and ingestion.
 */
export async function parsePdfToKnowledgeDocument(
  bytes: Uint8Array,
  options: ParsePdfOptions
): Promise<DraftKnowledgeDocument> {
  validatePdfBuffer(bytes);

  const safeBytes = new Uint8Array(bytes);
  const extracted = await extractText(safeBytes, { mergePages: true });
  const text = normalizeDocumentText(extracted.text);

  if (!text || text.length < 20) {
    throw new AgentError(
      'VALIDATION_ERROR',
      'No readable text could be extracted from this PDF (it may be a scanned image).'
    );
  }

  return {
    sourceType: 'cv_pdf',
    externalKey: options.externalKey,
    title: options.title.trim(),
    content: text,
    language: options.language ?? 'both',
    visibility: options.visibility ?? 'public',
    category: options.category ?? 'cv',
    sourceUrl: options.sourceUrl,
    metadata: {
      totalPages: extracted.totalPages,
      byteLength: bytes.byteLength,
    },
  };
}
