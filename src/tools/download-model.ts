import { z } from "zod";
import { downloadModelVersion } from "../client/index.js";
import { FILE_FORMAT, FILE_FP, FILE_SIZE } from "../types.js";

export const name = "civitai_download_model";

export const description =
  "Download a CivitAI model version (model, LoRA, etc.) to a path. You must specify outputPath (directory or full file path) in each call—where to save the file. Returns modelType (Checkpoint, LORA, etc.), modelName, versionName, filePath, size, and format.";

export const inputSchema = z.object({
  modelVersionId: z.number().describe("The model version ID to download"),
  outputPath: z.string().describe("Directory or full path where to save the file. Must be provided in each call (e.g. from the user prompt)."),
  type: z.string().optional().describe("File type filter for download URL"),
  format: z.enum(FILE_FORMAT).optional().describe("Preferred format: SafeTensor, PickleTensor, Other"),
  size: z.enum(FILE_SIZE).optional().describe("Model size: full, pruned"),
  fp: z.enum(FILE_FP).optional().describe("Floating point: fp16, fp32"),
});

export type DownloadModelInput = z.infer<typeof inputSchema>;

export async function handler(args: DownloadModelInput): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const result = await downloadModelVersion({
    modelVersionId: args.modelVersionId,
    outputPath: args.outputPath,
    type: args.type,
    format: args.format,
    size: args.size,
    fp: args.fp,
  });
  const text = JSON.stringify(result, null, 2);
  return { content: [{ type: "text", text }] };
}
