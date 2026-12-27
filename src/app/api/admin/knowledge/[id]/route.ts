import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { getDb, isDatabaseConfigured } from '@/core/db/client';
import { knowledgeChunks, knowledgeDocuments } from '@/core/db/schema';
import { requireAdminRequest, writeAdminAuditLog } from '@/core/security/admin-guard';

const PatchDocSchema = z.object({
  isActive: z.boolean().optional(),
  visibility: z.enum(['public', 'private']).optional(),
});

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = requireAdminRequest(req);
    if (!isDatabaseConfigured()) {
      throw new AgentError('NOT_CONFIGURED', 'Database is not configured.');
    }

    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid document ID.');
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new AgentError('VALIDATION_ERROR', 'Invalid JSON body.');
    }

    const parsed = PatchDocSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid update fields.');
    }

    const db = getDb();
    const updated = await db.transaction(async tx => {
      const [doc] = await tx
        .update(knowledgeDocuments)
        .set({
          ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
          ...(parsed.data.visibility !== undefined ? { visibility: parsed.data.visibility } : {}),
          updatedAt: new Date(),
        })
        .where(eq(knowledgeDocuments.id, id))
        .returning({
          id: knowledgeDocuments.id,
          visibility: knowledgeDocuments.visibility,
          isActive: knowledgeDocuments.isActive,
        });

      if (!doc) return null;

      // Security invariant: mirror visibility onto chunks and erase vector embeddings when marked private
      if (parsed.data.visibility !== undefined) {
        await tx
          .update(knowledgeChunks)
          .set({
            visibility: parsed.data.visibility,
            ...(parsed.data.visibility === 'private' ? { embedding: null } : {}),
          })
          .where(eq(knowledgeChunks.documentId, id));
      }

      return doc;
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Document not found.' }, { status: 404 });
    }

    await writeAdminAuditLog({
      actor: session.email,
      action: 'knowledge.patch',
      target: id,
      metadata: parsed.data,
    });

    return NextResponse.json({ success: true, document: updated });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = requireAdminRequest(req);
    if (!isDatabaseConfigured()) {
      throw new AgentError('NOT_CONFIGURED', 'Database is not configured.');
    }

    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid document ID.');
    }

    const db = getDb();
    const deleted = await db
      .delete(knowledgeDocuments)
      .where(eq(knowledgeDocuments.id, id))
      .returning({ id: knowledgeDocuments.id });

    if (deleted.length === 0) {
      return NextResponse.json({ success: false, error: 'Document not found.' }, { status: 404 });
    }

    await writeAdminAuditLog({
      actor: session.email,
      action: 'knowledge.delete',
      target: id,
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
