import { get } from "./api.js";
import type { Model, ModelsResponse } from "../types.js";
import type {
  ModelType,
  ModelSort,
  Period,
  AllowCommercialUse,
} from "../types.js";

export interface GetModelsParams {
  limit?: number;
  page?: number;
  query?: string;
  tag?: string;
  username?: string;
  types?: ModelType[];
  sort?: ModelSort;
  period?: Period;
  rating?: number;
  favorites?: boolean;
  hidden?: boolean;
  primaryFileOnly?: boolean;
  allowNoCredit?: boolean;
  allowDerivatives?: boolean;
  allowDifferentLicenses?: boolean;
  allowCommercialUse?: AllowCommercialUse;
  nsfw?: boolean;
  supportsGeneration?: boolean;
}

export async function getModels(params: GetModelsParams = {}): Promise<ModelsResponse> {
  return get<ModelsResponse>("/models", params);
}

export async function getModelById(modelId: number): Promise<Model> {
  return get<Model>(`/models/${modelId}`);
}
