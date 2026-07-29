import "server-only";
import { supabase } from "@/lib/supabase";
import { requiredEnv } from "@/lib/env";
import type { SowChunk } from "@/lib/types";

const GEMINI = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-embedding-001";

const DIMS = 1536;

const BATCH_LIMIT = 100;

type TaskType = "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT";

async function geminiFetch(path: string, body: unknown) {
  const res = await fetch(`${GEMINI}/${MODEL}:${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": requiredEnv("ACCORD_EMBEDDING_KEY"),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Embedding failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

export async function embed(
  text: string,
  taskType: TaskType = "RETRIEVAL_QUERY",
): Promise<number[]> {
  const json = await geminiFetch("embedContent", {
    content: { parts: [{ text }] },
    taskType,
    outputDimensionality: DIMS,
  });
  return json.embedding.values;
}

export async function embedBatch(
  texts: string[],
  taskType: TaskType = "RETRIEVAL_DOCUMENT",
): Promise<number[][]> {
  const out: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_LIMIT) {
    const json = await geminiFetch("batchEmbedContents", {
      requests: texts.slice(i, i + BATCH_LIMIT).map((text) => ({
        model: `models/${MODEL}`,
        content: { parts: [{ text }] },
        taskType,
        outputDimensionality: DIMS,
      })),
    });
    out.push(...json.embeddings.map((e: { values: number[] }) => e.values));
  }

  return out;
}

export async function retrieveSowChunks(
  projectId: string,
  request: string,
  matchCount = 5,
): Promise<SowChunk[]> {
  const { data, error } = await supabase.rpc("match_sow_chunks", {
    p_project_id: projectId,
    p_query_embedding: await embed(request),
    p_match_count: matchCount,
  });

  if (error) throw new Error(`SOW retrieval failed: ${error.message}`);
  return data ?? [];
}
