export const name = "rename_civitai_file_with_base_model";

export const description =
  "Rename CivitAI files (LoRA, model, etc.) to include their base model as a prefix. You indicate in this chat which files to process (by writing their paths or listing them); no form to fill. The assistant will use civitai_rename_with_base_model for each file. If a filename already has the base model prefix, it is left unchanged.";

/**
 * No arguments: the user indicates the files in the same chat (paths, list, or references).
 */
export function getMessages(): Array<{ role: "user"; content: { type: "text"; text: string } }> {
  return [
    {
      role: "user",
      content: {
        type: "text",
        text: `I want to rename one or more CivitAI-downloaded files so their filename includes the base model prefix (e.g. flux2_my_lora.safetensors). I will indicate in this chat which files to process: I'll write their full paths, list them, or refer to them.

For each file path I give you in this conversation, use the civitai_rename_with_base_model tool with that filePath to look up the file on CivitAI, get its base model, and rename the file to include the prefix. If a filename already has the base model prefix, do not change it (to avoid flux2_flux2_...).

Wait for me to tell you which files to process, or look at the paths I've already written in this chat.`,
      },
    },
  ];
}
