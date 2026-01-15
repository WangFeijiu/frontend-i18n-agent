# Frontend i18n Agent - MCP Server

一个标准化的 MCP (Model Context Protocol) Server，为前端国际化提供自动化工具。

## ✅ 已实现标准 MCP 协议

此项目完全遵循 MCP 规范，包括：

-   ✅ **ListTools API** - 自动暴露工具列表给 Client
-   ✅ **CallTool API** - 统一的工具调用处理器
-   ✅ **Tool Schema** - 完整的参数定义和类型
-   ✅ **Stdio Transport** - 标准的进程间通信

## 可用工具

| 工具名          | 描述                   | 必需参数                           |
| --------------- | ---------------------- | ---------------------------------- |
| `scanProject`   | 扫描项目所有源代码文件 | 无                                 |
| `scanChinese`   | 扫描并提取中文文本     | `root` (目录路径)                  |
| `transformI18n` | 将中文转为 i18n 调用   | `file` (文件路径), `dryRun` (可选) |
| `runBuild`      | 执行构建命令           | `cmd` (命令字符串)                 |

## 快速开始

### 1. 安装依赖并构建

```bash
npm install
npm run build
```

### 2. 在 MCP Client 中配置

#### Claude Desktop (推荐)

编辑 `~/.claude/claude_desktop_config.json`：

```json
{
    "mcpServers": {
        "frontend-i18n-agent": {
            "command": "node",
            "args": ["--import", "tsx/esm", "/your/full/path/to/frontend-i18n-agent/dist/server.js"]
        }
    }
}
```

#### Cursor / Continue

在各自的 MCP 配置文件中添加相同的配置。

#### VS Code (仅支持 Copilot Chat 灰度)

⚠️ **注意**：VS Code 原生不支持 MCP，需要使用支持 MCP 的 Copilot Chat 版本。

### 3. 重启客户端

重启你的 MCP Client（Claude Desktop 等）以加载新配置。

### 4. 验证工具可用性

在 Claude Desktop 中，你应该能看到工具列表：

```
Available Tools:
- scanProject
- scanChinese
- transformI18n
- runBuild
```

## 使用示例

### 扫描项目文件

```
请扫描当前项目，列出所有 TypeScript 文件
```

### 提取中文文本

```
扫描 src 目录，找出所有包含中文的文件和文本
```

### 转换为 i18n

```
将 src/components/App.tsx 中的中文文本转换为 i18n 调用
```

### 运行构建

```
执行 npm run build 命令
```

## 测试 MCP Server

如果你想在开发时测试 MCP Server 是否正常工作：

```bash
# 启动 Server（会等待 Client 连接）
npm run dev:server
```

Server 会输出：

```
[MCP Server] running...
```

然后从 MCP Client 连接即可。

## 项目结构

```
frontend-i18n-agent/
├── src/
│   ├── server.ts           # MCP Server 入口
│   ├── tools/              # 工具实现
│   │   ├── scanProject.ts
│   │   ├── scanChinese.ts
│   │   ├── transformI18n.ts
│   │   └── runBuild.ts
│   └── client.ts           # 测试客户端（可选）
├── dist/                   # 编译输出
├── mcp-config.json         # 配置示例
└── package.json
```

## 核心改进说明

### 修复的问题

1. **缺少 ListTools 处理器** - Client 无法发现工具
2. **工具注册冲突** - 所有工具都注册同一个 request handler
3. **缺少 Schema 定义** - Client 不知道需要什么参数

### 解决方案

-   在 `server.ts` 中添加了 `ListToolsRequestSchema` 处理器
-   统一使用 `switch` 语句路由到对应工具函数
-   每个工具函数返回标准 MCP 响应格式：`{ content: [{ type, text }] }`

## 故障排除

### 工具未出现在列表中

1. 检查 `dist/server.js` 是否存在
2. 检查路径是否正确（必须使用完整绝对路径）
3. 查看 MCP Client 的错误日志

### 调用时出现 "Unknown tool"

-   确认 `server.ts` 中的 `tools` 数组包含对应工具
-   确认工具名称与注册名称完全一致

### Node.js 版本问题

-   推荐 Node.js 18+
-   确保支持 `--import` flag（Node.js 18.19.0+）

## 开发说明

### 添加新工具

1. 在 `src/tools/` 下创建新文件
2. 导出 `async function toolName(args: any)`
3. 返回标准 MCP 格式：`{ content: [{ type: "text", text: string }] }`
4. 在 `server.ts` 的 `tools` 数组中添加 schema
5. 在 `CallToolRequestSchema` 的 switch 中添加 case

## License

MIT
