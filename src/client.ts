import { spawn } from "child_process";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function main() {
    // 启动 MCP Server
    const transport = new StdioClientTransport({
        command: "node",
        args: ["dist/server.js"],
    });

    const client = new Client({ name: "i18n-agent", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);

    console.log("[Agent] Connected to MCP Server");

    // Loop
    let done = false;
    let iteration = 0;

    while (!done && iteration < 5) {
        iteration++;

        console.log(`[Agent] Iteration ${iteration} - scanning Chinese...`);
        const scanResult = await client.callTool({
            name: "scanChinese",
            arguments: { root: "." },
        });

        const scanData = JSON.parse((scanResult.content[0] as any).text || "{}");

        if (!scanData.files || scanData.files.length === 0) {
            console.log("[Agent] No Chinese found, exiting.");
            done = true;
            break;
        }

        console.log(`[Agent] Found ${scanData.files.length} files with Chinese text`);

        // Transform
        for (const f of scanData.files) {
            console.log(`[Agent] Transforming ${f.file}...`);
            await client.callTool({
                name: "transformI18n",
                arguments: { file: f.file },
            });
        }

        // Run Build
        console.log("[Agent] Running build...");
        const buildResult = await client.callTool({
            name: "runBuild",
            arguments: { cmd: "npm run build" },
        });

        const buildData = JSON.parse((buildResult.content[0] as any).text || "{}");

        console.log(buildData.stdout);
        if (buildData.success) {
            console.log("[Agent] Build successful!");
            done = true;
        } else {
            console.log("[Agent] Build failed, iteration will retry...");
            // 可以加入：分析 build.stderr 自动修复
            if (buildData.stderr) {
                console.log("[Agent] Build error:", buildData.stderr);
            }
        }
    }

    console.log("[Agent] Finished");
}

main().catch((error) => {
    console.error("[Agent] Error:", error);
    process.exit(1);
});
