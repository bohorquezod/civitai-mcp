import { get } from "./api.js";
import type { TagsResponse } from "../types.js";

export interface GetTagsParams {
  limit?: number;
  page?: number;
}

export async function getTags(params: GetTagsParams = {}): Promise<TagsResponse> {
  return get<TagsResponse>("/tags", params);
}
