import type {
  KnowledgeCategory,
  KnowledgeLanguage,
  KnowledgeSourceType,
  KnowledgeVisibility,
  StoredCitation,
} from '../db/schema';

/**
 * Unpersisted knowledge document emitted by ingestion sources (JSON, PDF, GitHub, manual).
 */
export interface DraftKnowledgeDocument {
  sourceType: KnowledgeSourceType;
  externalKey: string;
  title: string;
  content: string;
  language: KnowledgeLanguage;
  visibility: KnowledgeVisibility;
  category: KnowledgeCategory;
  sourceUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface TextChunk {
  index: number;
  content: string;
  tokenCount: number;
  metadata: Record<string, unknown>;
}

export interface ChunkOptions {
  /** Target maximum characters per chunk (keeps Arabic/English semantic units compact). */
  maxChars?: number;
  /** Overlap characters carried from the previous chunk boundary for recall continuity. */
  overlapChars?: number;
  /** Extra metadata merged onto every chunk. */
  metadata?: Record<string, unknown>;
}

export interface IngestionOutcome {
  externalKey: string;
  documentId: string;
  status: 'inserted' | 'updated' | 'skipped_unchanged' | 'stored_private_unindexed';
  chunkCount: number;
  embeddedCount: number;
}

export interface BatchSyncReport {
  total: number;
  inserted: number;
  updated: number;
  skipped: number;
  privateOnly: number;
  totalChunks: number;
  totalEmbedded: number;
  outcomes: IngestionOutcome[];
}

export interface RetrievedChunk {
  chunkId: string;
  documentId: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  sourceUrl?: string;
  vectorScore: number;
  lexicalScore: number;
  hybridScore: number;
  metadata: Record<string, unknown>;
}

export interface RetrievalOptions {
  query: string;
  limit?: number;
  category?: KnowledgeCategory;
  minVectorSimilarity?: number;
  /** Optional precomputed query embedding (useful in tests or multi-tool calls). */
  queryEmbedding?: number[];
  env?: Record<string, string | undefined>;
}

export interface RetrievalResult {
  chunks: RetrievedChunk[];
  citations: StoredCitation[];
  topSimilarity: number;
  usedVectorSearch: boolean;
  usedLexicalSearch: boolean;
}
