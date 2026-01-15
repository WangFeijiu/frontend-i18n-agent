import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { scanChinese } from "./tools/scanChinese.js";
import { transformI18n } from "./tools/transformI18n.js";
import { runBuild } from "./tools/runBuild.js";
import { scanProject } from "./tools/scanProject.js";

console.error("[MCP Server] Initializing server...");

const server = new Server({ name: "frontend-i18n-agent", version: "1.0.0" }, { capabilities: { tools: {} } });

console.error("[MCP Server] Server created");

// 定义所有工具的 schema
const tools = [
    {
        name: "scanProject",
        description: "Scan the current project and return all TypeScript/JavaScript files",
        inputSchema: {
            type: "object",
            properties: {},
        },
    },
    {
        name: "scanChinese",
        description: "Scan project files for Chinese characters and extract them",
        inputSchema: {
            type: "object",
            properties: {
                root: {
                    type: "string",
                    description: "Root directory path to scan",
                },
            },
            required: ["root"],
        },
    },
    {
        name: "transformI18n",
        description: "Transform Chinese strings in a file to use i18n function calls",
        inputSchema: {
            type: "object",
            properties: {
                file: {
                    type: "string",
                    description: "File path to transform",
                },
                dryRun: {
                    type: "boolean",
                    description: "If true, only preview changes without modifying the file",
                },
            },
            required: ["file"],
        },
    },
    {
        name: "runBuild",
        description: "Execute a build command and return the output",
        inputSchema: {
            type: "object",
            properties: {
                cmd: {
                    type: "string",
                    description: "Build command to execute",
                },
            },
            required: ["cmd"],
        },
    },
];

console.error("[MCP Server] Setting up ListTools handler...");
// 注册 ListTools 处理器（Client 调用 /tools/list 时触发）
server.setRequestHandler(ListToolsRequestSchema, async () => {
    console.error("[MCP Server] ListTools called");
    return { tools };
});

console.error("[MCP Server] Setting up CallTool handler...");
// 注册 CallTool 统一处理器（Client 调用 /tools/call 时触发）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    console.error(`[MCP Server] Received tool call: ${name}`, args);
    console.error(`[MCP Server] Current working directory: ${process.cwd()}`);

    switch (name) {
        case "scanProject":
            const result = await scanProject(args);
            console.error(`[MCP Server] scanProject result:`, result);
            return result;
        case "scanChinese":
            return await scanChinese(args);
        case "transformI18n":
            return await transformI18n(args);
        case "runBuild":
            return await runBuild(args);
        default:
            throw new Error(`Unknown tool: ${name}`);
    }
});

// 启动 MCP Server（等待 Client 连接）
async function main() {
    console.error("[MCP Server] Creating transport...");
    const transport = new StdioServerTransport();
    console.error("[MCP Server] Connecting to transport...");
    await server.connect(transport);
    console.error("[MCP Server] running...");
}

main().catch((error) => {
    console.error("[MCP Server] Error:", error);
    process.exit(1);
});
