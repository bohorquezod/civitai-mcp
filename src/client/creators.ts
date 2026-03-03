import { get, buildQuery } from "./api.js";
import type { CreatorsResponse } from "../types.js";

export interface GetCreatorsParams {
  query?: string;
  limit?: number;
  page?: number;
}

export async function getCreators(params: GetCreatorsParams = {}): Promise<CreatorsResponse> {
  return get<CreatorsResponse>("/creators", params);
}
