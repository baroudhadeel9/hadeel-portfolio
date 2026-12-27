import 'server-only';
import { embed, embedMany } from 'ai';
import { EMBEDDING_DIMENSIONS } from '../ai/config';
import { AgentError } from '../ai/errors';
import { resolveEmbeddingModel } from '../ai/provider';

const MAX_EMBED_BATCH_SIZE = 50;

export interface EmbeddingBatchOptions {
  taskType?: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';
  env?: Record<string, string | undefined>;
}

/**
 * Generates a single normalized 768-dimension embedding vector for semantic search queries.
 */
export async function generateQueryEmbedding(
  query: string,
  options: EmbeddingBatchOptions = {}
): Promise<number[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new AgentError(
      'VALIDATION_ERROR',
      'Query text cannot be empty when generating embeddings.'
    );
  }

  const { model } = resolveEmbeddingModel({ env: options.env });
  const { embedding } = await embed({
    model,
    value: trimmed,
    dimensions: EMBEDDING_DIMENSIONS,
    providerOptions: {
      google: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
        taskType: options.taskType ?? 'RETRIEVAL_QUERY',
      },
    },
  });

  if (embedding.length !== EMBEDDING_DIMENSIONS) {
    throw new AgentError(
      'PROVIDER_ERROR',
      `Unexpected embedding dimension ${embedding.length}; expected ${EMBEDDING_DIMENSIONS}.`
    );
  }

  return embedding;
}

/**
 * Generates 768-dimension embeddings in bounded batches for public knowledge chunks.
 * Never pass `private` content to this function.
 */
export async function generateDocumentEmbeddings(
  texts: readonly string[],
  options: EmbeddingBatchOptions = {}
): Promise<number[][]> {
  if (texts.length === 0) return [];

  const { model } = resolveEmbeddingModel({ env: options.env });
  const results: number[][] = [];

  for (let i = 0; i < texts.length; i += MAX_EMBED_BATCH_SIZE) {
    const batch = texts.slice(i, i + MAX_EMBED_BATCH_SIZE);
    const { embeddings } = await embedMany({
      model,
      values: [...batch],
      dimensions: EMBEDDING_DIMENSIONS,
      providerOptions: {
        google: {
          outputDimensionality: EMBEDDING_DIMENSIONS,
          taskType: options.taskType ?? 'RETRIEVAL_DOCUMENT',
        },
      },
    });

    for (const vec of embeddings) {
      if (vec.length !== EMBEDDING_DIMENSIONS) {
        throw new AgentError(
          'PROVIDER_ERROR',
          `Unexpected batch embedding dimension ${vec.length}; expected ${EMBEDDING_DIMENSIONS}.`
        );
      }
      results.push(vec);
    }
  }

  return results;
}

/**
 * Serializes a numeric vector into a safe PostgreSQL `pgvector` literal (`[0.1,0.2,...]`).
 * Rejects non-finite values to prevent malformed SQL literals.
 */
export function formatVectorLiteral(embedding: readonly number[]): string {
  if (embedding.length !== EMBEDDING_DIMENSIONS) {
    throw new AgentError(
      'VALIDATION_ERROR',
      `Vector literal requires ${EMBEDDING_DIMENSIONS} dimensions; received ${embedding.length}.`
    );
  }
  const safeValues = embedding.map(v => {
    if (!Number.isFinite(v)) {
      throw new AgentError('VALIDATION_ERROR', 'Embedding contains non-finite numeric value.');
    }
    return v.toFixed(7);
  });
  return `[${safeValues.join(',')}]`;
}
