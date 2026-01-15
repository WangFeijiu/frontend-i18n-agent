# VSCode Agent 配置说明

## 在 VSCode 中添加 Frontend i18n Agent

这个项目是一个 MCP (Model Context Protocol) Server，提供前端国际化自动化工具。

### 配置步骤

1. **确保项目已构建**

    ```bash
    npm run build
    ```

2. **在 VSCode 中配置 MCP Server**

    找到 VSCode 的用户设置文件：

    - Windows: `%APPDATA%\Code\User\settings.json`
    - macOS: `~/Library/Application Support/Code/User/settings.json`
    - Linux: `~/.config/Code/User/settings.json`

3. **添加 MCP 配置**

    在 `settings.json` 中添加以下配置：

    ```json
    {
        "mcpServers": {
            "frontend-i18n-agent": {
                "command": "node",
                "args": ["--import", "tsx/esm", "e:/vs code/Microsoft VS Code/frontend-i18n-agent/dist/server.js"]
            }
        }
    }
    ```

    **注意**：请根据你的实际路径调整 `dist/server.js` 的完整路径。

4. **重启 VSCode**

    重启 VSCode 以加载新的 MCP Server 配置。

### 可用工具

配置成功后，这个 agent 提供以下工具：

1. **scanProject** - 扫描项目中的所有源代码文件（ts, tsx, js, jsx），排除 node_modules 和 dist
2. **scanChinese** - 扫描项目中的中文文本
3. **transformI18n** - 将中文文本转换为 i18n 调用
4. **runBuild** - 执行项目构建

### 使用示例

在与支持 MCP 的 AI 助手对话时，你可以直接请求：

-   "扫描项目中的所有源代码文件"
-   "扫描项目中的所有中文文本"
-   "将这个文件中的中文转换为 i18n 调用"
-   "运行项目构建"

### 验证配置

重启 VSCode 后，你可以通过以下方式验证配置是否成功：

-   检查 VSCode 的输出面板中是否有 MCP 相关的日志
-   在 AI 助手的工具列表中查找 `frontend-i18n-agent` 相关的工具

### 故障排除

如果 agent 没有正常工作，请检查：

1. 路径是否正确且完整
2. Node.js 版本是否兼容（建议 Node.js 18+）
3. 项目是否已成功构建（`dist/` 目录存在）
4. 查看终端输出获取错误信息

### 开发模式

如果你想使用开发模式运行 server（使用 TypeScript 源码）：

```json
{
    "mcpServers": {
        "frontend-i18n-agent": {
            "command": "node",
            "args": ["--import", "tsx/esm", "e:/vs code/Microsoft VS Code/frontend-i18n-agent/src/server.ts"]
        }
    }
}
```

这样可以在不重新构建的情况下使用最新的代码更改。
