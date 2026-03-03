import { z } from "zod";
import { getModelVersion, getModelVersionByHash } from "../client/index.js";

export const name = "civitai_get_model_version";

export const description =
  "Get a CivitAI model version by modelVersionId or by hash. Returns version details including files, download URLs, trained words, and images.";

export const inputSchema = z.object({
  modelVersionId: z.number().optional().describe("The model version ID"),
  hash: z.string().optional().describe("The model version hash (use when modelVersionId is not provided)"),
}).refine((data) => data.modelVersionId !== undefined || data.hash !== undefined, {
  message: "Either modelVersionId or hash must be provided",
});

export type GetModelVersionInput = z.infer<typeof inputSchema>;

export async function handler(args: GetModelVersionInput): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  if (args.modelVersionId === undefined && !args.hash) {
    return { content: [{ type: "text", text: JSON.stringify({ error: "Either modelVersionId or hash must be provided" }) }] };
  }
  const version = args.modelVersionId !== undefined
    ? await getModelVersion(args.modelVersionId)
    : await getModelVersionByHash(args.hash!);
  const text = JSON.stringify(version, null, 2);
  return { content: [{ type: "text", text }] };
}
