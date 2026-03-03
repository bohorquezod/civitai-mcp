import { get } from "./api.js";
import type { ModelVersion } from "../types.js";

export async function getModelVersion(modelVersionId: number): Promise<ModelVersion> {
  return get<ModelVersion>(`/model-versions/${modelVersionId}`);
}

export async function getModelVersionByHash(hash: string): Promise<ModelVersion> {
  return get<ModelVersion>(`/model-versions/by-hash/${encodeURIComponent(hash)}`);
}
