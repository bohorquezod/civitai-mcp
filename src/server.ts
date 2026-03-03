import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as searchModels from "./tools/search-models.js";
import * as getModel from "./tools/get-model.js";
import * as searchCreators from "./tools/search-creators.js";
import * as getImages from "./tools/get-images.js";
import * as getModelVersion from "./tools/get-model-version.js";
import * as getTags from "./tools/get-tags.js";
import * as downloadModel from "./tools/download-model.js";
import * as renameWithBaseModel from "./tools/rename-with-base-model.js";
import * as promptRenameWithBaseModel from "./prompts/rename-with-base-model.js";

const server = new McpServer({
  name: "civitai-mcp",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {},
  },
});

// civitai_search_models
server.registerTool(
  searchModels.name,
  { description: searchModels.description, inputSchema: searchModels.inputSchema },
  async (args) => searchModels.handler(args as searchModels.SearchModelsInput)
);

// civitai_get_model
server.registerTool(
  getModel.name,
  { description: getModel.description, inputSchema: getModel.inputSchema },
  async (args) => getModel.handler(args as getModel.GetModelInput)
);

// civitai_search_creators
server.registerTool(
  searchCreators.name,
  { description: searchCreators.description, inputSchema: searchCreators.inputSchema },
  async (args) => searchCreators.handler(args as searchCreators.SearchCreatorsInput)
);

// civitai_get_images
server.registerTool(
  getImages.name,
  { description: getImages.description, inputSchema: getImages.inputSchema },
  async (args) => getImages.handler(args as getImages.GetImagesInput)
);

// civitai_get_model_version
server.registerTool(
  getModelVersion.name,
  { description: getModelVersion.description, inputSchema: getModelVersion.inputSchema },
  async (args) => getModelVersion.handler(args as getModelVersion.GetModelVersionInput)
);

// civitai_get_tags
server.registerTool(
  getTags.name,
  { description: getTags.description, inputSchema: getTags.inputSchema },
  async (args) => getTags.handler(args as getTags.GetTagsInput)
);

// civitai_download_model
server.registerTool(
  downloadModel.name,
  { description: downloadModel.description, inputSchema: downloadModel.inputSchema },
  async (args) => downloadModel.handler(args as downloadModel.DownloadModelInput)
);

// civitai_rename_with_base_model
server.registerTool(
  renameWithBaseModel.name,
  { description: renameWithBaseModel.description, inputSchema: renameWithBaseModel.inputSchema },
  async (args) => renameWithBaseModel.handler(args as renameWithBaseModel.RenameWithBaseModelInput)
);

// Prompt: rename_civitai_file_with_base_model (no args; user indicates files in the chat)
server.registerPrompt(
  promptRenameWithBaseModel.name,
  {
    description: promptRenameWithBaseModel.description,
  },
  () => ({
    description: promptRenameWithBaseModel.description,
    messages: promptRenameWithBaseModel.getMessages(),
  })
);

export { server };
