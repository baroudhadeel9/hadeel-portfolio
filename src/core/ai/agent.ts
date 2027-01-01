import 'server-only';
import { ToolLoopAgent, isStepCount, type InferAgentUIMessage } from 'ai';
import type { StoredCitation, StoredToolTrace } from '../db/schema';
import { resolveChatModel, type ResolvedChatModel } from './provider';
import { buildAgentSystemPrompt, type DetectedLanguage, type VisitorType } from './prompts';
import {
  DEFAULT_LIVE_AGENT_CONFIG,
  recordChatTurnAndMetrics,
  type LiveAgentConfig,
} from './telemetry';
import { createPortfolioTools, type PortfolioToolSet } from './tools';

export interface PortfolioAgentMetadata {
  provider?: string;
  model?: string;
  citations?: StoredCitation[];
  latencyMs?: number;
}

export interface CreatePortfolioAgentOptions {
  settings?: LiveAgentConfig;
  uiLocale?: DetectedLanguage;
  detectedLanguage?: DetectedLanguage;
  visitorType?: VisitorType;
  prefetchedKnowledgeContext?: string;
  initialCitations?: StoredCitation[];
  sessionId?: string | null;
  assistantMessageId?: string;
  latestUserText?: string;
  startedAtMs?: number;
  env?: Record<string, string | undefined>;
}

export interface PortfolioAgentInstance {
  agent: ToolLoopAgent<never, PortfolioToolSet>;
  resolvedModel: ResolvedChatModel;
  getCollectedCitations: () => StoredCitation[];
  getToolTraces: () => StoredToolTrace[];
}

/**
 * Instantiates a bounded, tool-calling AI Portfolio Agent backed by Vercel AI SDK v7
 * (`ToolLoopAgent` + `isStepCount(5)` safety cap) and a swappable provider adapter.
 */
export function createPortfolioAgent(
  options: CreatePortfolioAgentOptions = {}
): PortfolioAgentInstance {
  const settings = options.settings ?? DEFAULT_LIVE_AGENT_CONFIG;
  const startedAtMs = options.startedAtMs ?? Date.now();
  const resolvedModel = resolveChatModel({
    preferredProvider: settings.activeProvider,
    preferredModelId: settings.activeModel,
    allowFallback: settings.fallbackEnabled,
    env: options.env,
  });

  const citationsByDoc = new Map<string, StoredCitation>();
  for (const cit of options.initialCitations ?? []) {
    citationsByDoc.set(cit.documentId, cit);
  }
  const toolTraces: StoredToolTrace[] = [];

  const tools = createPortfolioTools({
    onCitations: incoming => {
      for (const cit of incoming) {
        const prev = citationsByDoc.get(cit.documentId);
        if (!prev || (cit.similarity ?? 0) > (prev.similarity ?? 0)) {
          citationsByDoc.set(cit.documentId, cit);
        }
      }
    },
    onToolSummary: (toolName, summary) => {
      toolTraces.push({ toolName, summary });
    },
  });

  const instructions = buildAgentSystemPrompt({
    uiLocale: options.uiLocale,
    detectedLanguage: options.detectedLanguage,
    visitorType: options.visitorType,
    tone: settings.tone,
    personaAr: settings.personaAr,
    personaEn: settings.personaEn,
    customRules: settings.systemRules,
    prefetchedKnowledgeContext: options.prefetchedKnowledgeContext,
  });

  const agent = new ToolLoopAgent({
    model: resolvedModel.model,
    instructions,
    tools,
    temperature: 0.4,
    maxOutputTokens: Math.min(Math.max(settings.maxOutputTokens, 256), 2048),
    // Hard loop guard to prevent runaway tool loops and cost spikes
    stopWhen: isStepCount(5),
    onEnd: async event => {
      const inputTokens = event.totalUsage.inputTokens ?? 0;
      const outputTokens = event.totalUsage.outputTokens ?? 0;
      const latencyMs = Math.max(0, Date.now() - startedAtMs);

      await recordChatTurnAndMetrics({
        assistantMessageId: options.assistantMessageId,
        sessionId: options.sessionId ?? null,
        userText: options.latestUserText ?? '',
        assistantText: event.text ?? '',
        citations: [...citationsByDoc.values()],
        toolCalls: toolTraces,
        inputTokens,
        outputTokens,
        latencyMs,
        provider: resolvedModel.provider,
        model: resolvedModel.modelId,
      });
    },
  });

  return {
    agent,
    resolvedModel,
    getCollectedCitations: () => [...citationsByDoc.values()],
    getToolTraces: () => [...toolTraces],
  };
}

export type PortfolioAgentUIMessage = InferAgentUIMessage<PortfolioAgentInstance['agent']>;
