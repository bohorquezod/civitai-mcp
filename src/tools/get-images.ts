import { z } from "zod";
import { getImages } from "../client/index.js";
import { IMAGE_SORT, PERIOD } from "../types.js";

export const name = "civitai_get_images";

export const description =
  "Get images from CivitAI. Filter by modelId, modelVersionId, postId, username, NSFW level, sort (Most Reactions, Most Comments, Newest), and period. Returns paginated image list with metadata.";

export const inputSchema = z.object({
  modelId: z.number().optional().describe("Filter to images from this model"),
  modelVersionId: z.number().optional().describe("Filter to images from this model version"),
  postId: z.number().optional().describe("Filter to images from this post"),
  username: z.string().optional().describe("Filter to images from this user"),
  nsfw: z.union([z.boolean(), z.enum(["None", "Soft", "Mature", "X"])]).optional().describe("NSFW filter"),
  sort: z.enum(IMAGE_SORT).optional().describe("Sort: Most Reactions, Most Comments, Newest"),
  period: z.enum(PERIOD).optional().describe("Time frame: AllTime, Year, Month, Week, Day"),
  limit: z.number().min(1).max(200).optional().describe("Results per page (default 100)"),
  page: z.number().min(1).optional().describe("Page number"),
});

export type GetImagesInput = z.infer<typeof inputSchema>;

export async function handler(args: GetImagesInput): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const result = await getImages(args);
  const text = JSON.stringify(
    { items: result.items, metadata: result.metadata },
    null,
    2
  );
  return { content: [{ type: "text", text }] };
}
