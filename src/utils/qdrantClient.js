import config from "../config/config.js";

/**
 * Deterministic pseudo-random normalized vector of 384 dimensions based on text seed.
 * Ensures points satisfy the 384-dimensional cosine distance vector schema of ReckoMate in Qdrant.
 */
export function generateDeterministicVector(text, dim = 384) {
  const vector = new Float32Array(dim);
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  let seed = Math.abs(hash) || 123456789;
  let norm = 0;
  for (let i = 0; i < dim; i++) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const val = (seed / 4294967296) * 2 - 1;
    vector[i] = val;
    norm += val * val;
  }
  norm = Math.sqrt(norm);
  return Array.from(vector).map((v) => v / norm);
}

/**
 * Qdrant REST API helper
 */
export async function qdrantFetch(endpoint, options = {}) {
  const baseUrl = (config.QDRANT_URL || "").replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("QDRANT_URL is not configured.");
  }

  const url = `${baseUrl}${endpoint}`;
  const headers = {
    "Content-Type": "application/json",
    ...(config.QDRANT_API_KEY ? { "api-key": config.QDRANT_API_KEY } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(`Qdrant error (${response.status}): ${errorBody}`);
  }

  return response.json();
}

/**
 * Upsert points into Qdrant collection
 */
export async function upsertPoints(points, collectionName = config.QDRANT_COLLECTION_NAME) {
  if (!points || points.length === 0) return;
  return qdrantFetch(`/collections/${collectionName}/points?wait=true`, {
    method: "PUT",
    body: JSON.stringify({ points }),
  });
}

/**
 * Scroll points from Qdrant by file_id and organisation_admin_id
 */
export async function fetchFilePayloads(fileId, adminId, collectionName = config.QDRANT_COLLECTION_NAME) {
  const filter = {
    must: [
      { key: "file_id", match: { value: fileId } },
      { key: "organisation_admin_id", match: { value: adminId } },
      { key: "source", match: { value: "organisation_document" } },
    ],
  };

  let offset = null;
  const entries = [];

  while (true) {
    const body = {
      filter,
      with_payload: ["chunk_index", "page_index"],
      with_vector: false,
      limit: 1000,
    };
    if (offset !== null) {
      body.offset = offset;
    }

    const res = await qdrantFetch(`/collections/${collectionName}/points/scroll`, {
      method: "POST",
      body: JSON.stringify(body),
    });

    const points = res.result?.points || [];
    for (const point of points) {
      const payload = point.payload || {};
      const index = payload.chunk_index;
      if (typeof index === "number") {
        entries.push({
          index,
          page: payload.page_index,
          id: point.id,
        });
      }
    }

    offset = res.result?.next_page_offset ?? null;
    if (!offset) {
      break;
    }
  }

  // Select context points
  const wantedIds = selectContextPoints(entries);
  if (!wantedIds || wantedIds.length === 0) {
    return [];
  }

  // Retrieve full payloads
  const retrieveRes = await qdrantFetch(`/collections/${collectionName}/points`, {
    method: "POST",
    body: JSON.stringify({
      ids: wantedIds,
      with_payload: true,
      with_vector: false,
    }),
  });

  const records = retrieveRes.result || [];
  const payloads = records.map((r) => r.payload || {});
  payloads.sort((a, b) => (a.chunk_index || 0) - (b.chunk_index || 0));
  return payloads;
}

export function selectContextPoints(entries, maxChunks = 40) {
  if (!entries || entries.length === 0) return [];
  entries.sort((a, b) => a.index - b.index);
  return entries.filter((e) => e.index < maxChunks).map((e) => e.id);
}

export function buildContext(payloads, maxChars = 24000, chunkOverlap = 100) {
  const parts = [];
  let previousIndex = null;
  let previousPage = null;

  for (const payload of payloads) {
    let text = payload.text || "";
    const index = payload.chunk_index;
    const page = payload.page_index;

    if (previousIndex !== null && page !== previousPage) {
      parts.push("\n\n");
    } else if (
      previousIndex !== null &&
      index === previousIndex + 1 &&
      text.length > chunkOverlap
    ) {
      text = text.slice(chunkOverlap);
    }

    parts.push(text);
    previousIndex = index;
    previousPage = page;
  }

  return parts.join("").slice(0, maxChars);
}

export default {
  generateDeterministicVector,
  qdrantFetch,
  upsertPoints,
  fetchFilePayloads,
  buildContext,
};
