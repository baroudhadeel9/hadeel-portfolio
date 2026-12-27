import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { getDb, isDatabaseConfigured } from '@/core/db/client';
import { knowledgeGaps } from '@/core/db/schema';
import { requireAdminRequest, writeAdminAuditLog } from '@/core/security/admin-guard';

const GapPatchSchema = z.object({
  resolved: z.boolean(),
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
      throw new AgentError('VALIDATION_ERROR', 'Invalid gap ID.');
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new AgentError('VALIDATION_ERROR', 'Invalid JSON body.');
    }

    const parsed = GapPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid payload.');
    }

    const db = getDb();
    const [updated] = await db
      .update(knowledgeGaps)
      .set({ resolved: parsed.data.resolved })
      .where(eq(knowledgeGaps.id, id))
      .returning({ id: knowledgeGaps.id, resolved: knowledgeGaps.resolved });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Knowledge gap not found.' },
        { status: 404 }
      );
    }

    await writeAdminAuditLog({
      actor: session.email,
      action: 'gap.update',
      target: id,
      metadata: { resolved: parsed.data.resolved },
    });

    return NextResponse.json({ success: true, gap: updated });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
