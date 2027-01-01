import { NextRequest, NextResponse } from 'next/server';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { isDatabaseConfigured } from '@/core/db/client';
import { getServerEnv } from '@/core/env';
import { upsertKnowledgeDocument } from '@/core/rag/ingestion';
import { MAX_PDF_BYTES, parsePdfToKnowledgeDocument } from '@/core/rag/pdf-source';
import { requireAdminRequest, writeAdminAuditLog } from '@/core/security/admin-guard';

export async function POST(req: NextRequest) {
  try {
    const session = requireAdminRequest(req);
    if (!isDatabaseConfigured()) {
      throw new AgentError(
        'NOT_CONFIGURED',
        'DATABASE_URL must be configured before uploading PDFs.'
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const titleRaw = formData.get('title');
    const visibilityRaw = formData.get('visibility');
    const categoryRaw = formData.get('category');

    if (!(file instanceof File)) {
      throw new AgentError('VALIDATION_ERROR', 'A PDF file field named "file" is required.');
    }
    if (file.size === 0 || file.size > MAX_PDF_BYTES) {
      throw new AgentError('VALIDATION_ERROR', 'PDF size must be between 1 byte and 10 MB.');
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const safeSlug =
      file.name
        .toLowerCase()
        .replace(/\.pdf$/i, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60) || 'document';

    const visibility = visibilityRaw === 'private' ? 'private' : 'public';
    const category =
      categoryRaw === 'certificate' || categoryRaw === 'experience' || categoryRaw === 'other'
        ? categoryRaw
        : 'cv';
    const title =
      typeof titleRaw === 'string' && titleRaw.trim().length >= 2
        ? titleRaw.trim().slice(0, 180)
        : file.name.replace(/\.pdf$/i, '');

    const doc = await parsePdfToKnowledgeDocument(buffer, {
      externalKey: `pdf:${safeSlug}`,
      title,
      category,
      visibility,
    });

    const outcome = await upsertKnowledgeDocument(doc, {
      force: true,
      skipEmbeddings: !getServerEnv().GOOGLE_GENERATIVE_AI_API_KEY,
    });

    await writeAdminAuditLog({
      actor: session.email,
      action: 'knowledge.upload_pdf',
      target: outcome.documentId,
      metadata: {
        title,
        visibility,
        chunks: outcome.chunkCount,
      },
    });

    return NextResponse.json({ success: true, outcome }, { status: 201 });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
