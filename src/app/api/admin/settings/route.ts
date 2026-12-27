import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ALLOWED_AGENT_TONES,
  AI_PROVIDERS,
  CATALOG_CHAT_MODELS,
  isAllowedModelForProvider,
} from '@/core/ai/config';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { loadLiveAgentSettings } from '@/core/ai/telemetry';
import { getDb, isDatabaseConfigured } from '@/core/db/client';
import { agentSettings } from '@/core/db/schema';
import { requireAdminRequest, writeAdminAuditLog } from '@/core/security/admin-guard';

const UpdateSettingsSchema = z.object({
  enabled: z.boolean(),
  activeProvider: z.enum(AI_PROVIDERS),
  activeModel: z.string().min(1).max(120),
  fallbackEnabled: z.boolean(),
  personaAr: z.string().max(1500),
  personaEn: z.string().max(1500),
  tone: z.enum(ALLOWED_AGENT_TONES),
  systemRules: z.string().max(2000),
  maxOutputTokens: z.number().int().min(128).max(2048),
  dailyTokenBudget: z.number().int().min(0).max(5_000_000),
});

export async function GET(req: NextRequest) {
  try {
    requireAdminRequest(req);
    const settings = await loadLiveAgentSettings();
    return NextResponse.json({
      success: true,
      databaseConfigured: isDatabaseConfigured(),
      settings,
      catalogModels: CATALOG_CHAT_MODELS,
    });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = requireAdminRequest(req);
    if (!isDatabaseConfigured()) {
      throw new AgentError(
        'NOT_CONFIGURED',
        'DATABASE_URL must be configured to persist live agent settings.'
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new AgentError('VALIDATION_ERROR', 'Invalid JSON body.');
    }

    const parsed = UpdateSettingsSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid agent settings values.');
    }

    if (!isAllowedModelForProvider(parsed.data.activeProvider, parsed.data.activeModel)) {
      throw new AgentError(
        'VALIDATION_ERROR',
        `Model "${parsed.data.activeModel}" is not allowed for provider "${parsed.data.activeProvider}".`
      );
    }

    const db = getDb();
    const [saved] = await db
      .insert(agentSettings)
      .values({
        id: 'default',
        ...parsed.data,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: agentSettings.id,
        set: {
          ...parsed.data,
          updatedAt: new Date(),
        },
      })
      .returning();

    await writeAdminAuditLog({
      actor: session.email,
      action: 'settings.update',
      target: 'default',
      metadata: {
        enabled: parsed.data.enabled,
        provider: parsed.data.activeProvider,
        model: parsed.data.activeModel,
        dailyTokenBudget: parsed.data.dailyTokenBudget,
      },
    });

    return NextResponse.json({ success: true, settings: saved });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
