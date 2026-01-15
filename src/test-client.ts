import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function testMCPServer() {
    console.log("🚀 测试 MCP Server 连接...\n");

    // 创建 Client
    const client = new Client(
        {
            name: "test-client",
            version: "1.0.0",
        },
        {
            capabilities: {},
        }
    );

    // 连接到 Server
    const transport = new StdioClientTransport({
        command: "node",
        args: ["--import", "tsx/esm", "e:/vs code/Microsoft VS Code/frontend-i18n-agent/dist/server.js"],
    });

    try {
        await client.connect(transport);
        console.log("✅ 已连接到 MCP Server\n");

        // 1. 测试 ListTools
        console.log("📋 测试 ListTools...");
        const toolsResponse = await client.listTools();
        console.log("✅ 可用工具列表:");
        toolsResponse.tools.forEach((tool) => {
            console.log(`   - ${tool.name}: ${tool.description}`);
            if (Object.keys(tool.inputSchema.properties || {}).length > 0) {
                console.log(`     参数: ${Object.keys(tool.inputSchema.properties).join(", ")}`);
            }
        });
        console.log("");

        // 2. 测试 scanProject
        console.log("🔍 测试 scanProject...");
        const scanResult = await client.callTool({
            name: "scanProject",
            arguments: {},
        });
        console.log("✅ 扫描结果:");
        console.log(scanResult.content[0].text.substring(0, 200) + "...\n");

        // 3. 测试 scanChinese
        console.log("🇨🇳 测试 scanChinese...");
        const chineseResult = await client.callTool({
            name: "scanChinese",
            arguments: {
                root: process.cwd(),
            },
        });
        console.log("✅ 中文扫描结果:");
        console.log(chineseResult.content[0].text.substring(0, 300) + "...\n");

        console.log("🎉 所有测试通过！MCP Server 工作正常。");
    } catch (error) {
        console.error("❌ 测试失败:", error);
        process.exit(1);
    } finally {
        await client.close();
    }
}

testMCPServer();
