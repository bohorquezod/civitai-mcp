import { get } from "./api.js";
import type { ImagesResponse } from "../types.js";
import type { ImageSort, NsfwLevel, Period } from "../types.js";

export interface GetImagesParams {
  limit?: number;
  postId?: number;
  modelId?: number;
  modelVersionId?: number;
  username?: string;
  nsfw?: boolean | NsfwLevel;
  sort?: ImageSort;
  period?: Period;
  page?: number;
}

export async function getImages(params: GetImagesParams = {}): Promise<ImagesResponse> {
  return get<ImagesResponse>("/images", params);
}
