<p align="center">
  <img src="icon.svg" width="96" height="96" alt="DSH Gemini Notebook插件">
</p>

<h1 align="center">DSH Gemini Notebook插件</h1>

<p align="center">
  <b>在 DeepSeek Harness（DSH）智能体里使用 Google NotebookLM / Gemini Notebook</b><br>
  55 个工具：笔记本、来源、基于来源的问答、网络研究、音频播客、视频、幻灯片、测验等。
</p>

<p align="center">
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img alt="DeepSeek Harness plugin" src="https://img.shields.io/badge/DeepSeek%20Harness-dsh--plugin-4f7cf7"></a>
  <a href="https://modelcontextprotocol.io"><img alt="MCP" src="https://img.shields.io/badge/MCP-stdio-9b59e6"></a>
  <a href="https://pypi.org/project/notebooklm-mcp-cli/"><img alt="notebooklm-mcp-cli on PyPI" src="https://img.shields.io/pypi/v/notebooklm-mcp-cli?label=notebooklm-mcp-cli"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-green"></a>
</p>

<p align="center">
  简体中文 | <a href="README.en.md">English</a>
</p>

---

**dsh-gemini-notebook** 是一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件包（DSH 插件 / bundle），
它把 [Gemini Notebook / NotebookLM MCP 服务器](https://github.com/jacob-bd/gemini-notebook-mcp-cli)（`notebooklm-mcp-cli`）接入 DSH 智能体。
装好之后，你可以直接对 DSH 说
*「建一个关于量子计算的笔记本，把这三个链接加进去，再生成一期播客」*，
智能体就会通过 Gemini Notebook（原 Google NotebookLM）把它做完。

本插件包含一行 MCP 服务注册（DSH 内置的 MCP 管理器以 stdio 方式启动 `notebooklm-mcp` 服务器，服务器的工具在
DSH 中显示为 `mcp__gemini-notebook__<tool>`）和插件页里的 **「连接 Gemini Notebook」账号区**：
一个按钮用 `uv tool install` 安装 CLI，一个按钮打开浏览器登录 Google，登录后自动（重新）启动 MCP 服务，
账号区还会实时显示 MCP 服务的连接状态。

## 目录

- [什么是 DeepSeek Harness？](#什么是-deepseek-harness)
- [功能](#功能)
- [环境要求](#环境要求)
- [安装](#安装)
- [使用示例](#使用示例)
- [可用工具](#可用工具)
- [配置](#配置)
- [故障排查](#故障排查)
- [常见问题](#常见问题)
- [工作原理](#工作原理)
- [致谢与声明](#致谢与声明)

## 什么是 DeepSeek Harness？

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（**DSH**）是 DeepSeek 的 AI 智能体框架，
口号是「Everything is a Plugin（一切皆插件）」。它可以以桌面应用、Web 界面（`dsh web`）、无头 CLI、ACP 服务器或 SDK 的形式运行。
工具、界面面板、模型、技能和 MCP 连接等每一种能力都是 [Cordis](https://github.com/topics/cordis) 插件；
插件以 **bundle**（声明 `cordis.patch.yml` 的 npm 风格包）为单位组合成 **profile**。

本仓库就是这样一个 bundle：它把 Gemini Notebook 作为 MCP 工具提供方加入你的 DSH profile。

## 功能

- 📚 **笔记本**：列出、创建、重命名、生成摘要、删除 Gemini Notebook 笔记本。
- 🔗 **来源**：添加 URL、YouTube 视频、粘贴的文本、Google Drive 文档和本地文件（PDF、DOCX、音频、图片等）；读取来源原文；同步过期的 Drive 来源。
- 💬 **基于来源的问答**：只依据你的来源作答并附引用，也可以跨多个笔记本查询。对话保留在 NotebookLM 网页版的历史记录里。
- 🔎 **研究**：快速或深度网络研究、Google Drive 搜索，并导入找到的来源。
- 🎙️ **Studio**：生成音频概览（播客）、视频概览、幻灯片、信息图、报告、测验、闪卡、思维导图、数据表和交互式报告，并下载。
- 🗂️ **整理**：笔记、来源标签、集合、标签、别名、批量操作和多步流水线。
- 🤝 **分享**：公开链接和协作者邀请。
- 👤 **账号**：多个 Google 账号、用量配额查询、NotebookLM 企业版。

## 环境要求

| 要求 | 说明 |
|---|---|
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) | 桌面应用或 `dsh web`，profile 中需包含插件管理器（默认 profile 已包含） |
| [`uv`](https://docs.astral.sh/uv/) | 用于安装 Python MCP 服务器 |
| [`notebooklm-mcp-cli`](https://pypi.org/project/notebooklm-mcp-cli/) | 提供 `nlm` 命令行和 `notebooklm-mcp` 服务器 |
| Google 账号 | 能访问 [Gemini Notebook / NotebookLM](https://notebooklm.google.com) |

已在 Windows 上的 DeepSeek Harness `0.2.3-alpha.4`（`dsh web`）和 `notebooklm-mcp-cli` `0.19.2` 上验证。

## 安装

### 1. 安装插件包

**方式 A：让 DSH 智能体安装**（会话中需有 `plugin_manager` 工具，例如 Creator 模式）：

> 安装 DSH bundle：github:atorber/dsh-gemini-notebook

**方式 B：插件页面**。在 DSH 侧边栏打开 **Plugins（插件）**，选择安装并填入 `github:atorber/dsh-gemini-notebook`。

**方式 C：从本地克隆安装**，方便先改配置再装：

```bash
git clone https://github.com/atorber/dsh-gemini-notebook.git
```

然后对智能体说：*「安装这个目录的 bundle：/绝对路径/dsh-gemini-notebook」*。

默认开启热重载，工具会立即出现，无需重启。

### 2. 一键安装 CLI 并登录（插件页账号区）

在 **Plugins（插件）** 页找到本插件的 **「连接 Gemini Notebook」** 账号区：

1. **安装 CLI**：需要 [uv](https://docs.astral.sh/uv/)（Windows 上通常已在 `~\.local\bin\uv.exe`）。按钮执行
   `uv tool install notebooklm-mcp-cli`，把 `nlm` 和 `notebooklm-mcp` 两个命令装到 `~/.local/bin`
   （Windows 上是 `%USERPROFILE%\.local\bin`），装完自动重启 MCP 服务。
2. **登录**：按钮运行 `nlm login` 并在账号区给出浏览器授权链接，登录一次 Google 即可，随后自动重启 MCP 服务。
3. 账号区随后显示「已安装（版本）· 已登录」和「MCP 服务已连接（N 个工具）」。

也可以手动安装（只要 `notebooklm-mcp` 最终在 `PATH` 上即可，插件用裸命令 `notebooklm-mcp` 启动服务器，不写死任何路径）：

```bash
uv tool install notebooklm-mcp-cli   # 把 nlm 和 notebooklm-mcp 装到 ~/.local/bin
nlm login                            # 打开浏览器，登录一次 Google
nlm login --check                    # 应输出 "Authentication valid!"
```

装完后回到插件页账号区，点一次刷新即可让状态对齐。

### 3. 验证（保持不变）

### 3. 验证

让智能体：*「调用 gemini-notebook 的 server_info，并列出我的笔记本」*。
`server_info` 应显示 `auth_status: configured` 和 55 个可见工具。

## 使用示例

用自然语言和 DSH 智能体说：

- 「列出我的 Gemini Notebook 笔记本」
- 「创建名为『AI 战略研究』的笔记本，并添加 https://example.com/article 作为来源」
- 「对『云市场趋势』做深度研究，并导入被引用的来源」
- 「我的『产品研究』笔记本里有哪些关键发现？请标注来源」
- 「用这个笔记本生成一期深度音频播客，完成后下载」
- 「根据课堂笔记笔记本生成 10 道难题测验和一份学习指南」
- 「生成一份幻灯片，然后把第 3 页改得更简洁」
- 「这个笔记本里哪些 Google Drive 来源过期了？同步一下」

## 可用工具

工具以 `mcp__gemini-notebook__<name>` 形式提供。

| 分组 | 工具 |
|---|---|
| 笔记本 | `notebook_list`, `notebook_get`, `notebook_describe`, `notebook_create`, `notebook_rename`, `notebook_delete` |
| 来源 | `source_add`, `source_list_drive`, `source_describe`, `source_get_content`, `source_rename`, `source_sync_drive`, `source_delete` |
| 对话与查询 | `notebook_query`, `notebook_query_start`, `notebook_query_status`, `chat_configure`, `chat_list`, `chat_get`, `chat_export`, `cross_notebook_query` |
| Studio | `studio_create`, `studio_status`, `studio_revise`, `studio_delete`, `report`, `download_artifact`, `download_all_artifacts`, `export_artifact` |
| 研究 | `research_start`, `research_status`, `research_import` |
| 笔记 | `note`, `chat_save_to_note` |
| 整理 | `label`, `tag`, `collection_list`, `collection_create`, `collection_edit`, `collection_set_emoji`, `collection_delete` |
| 自动化 | `batch`, `pipeline` |
| 分享 | `notebook_share_status`, `notebook_share_public`, `notebook_share_invite`, `notebook_share_batch` |
| 账号 | `profile`, `alias`, `refresh_auth`, `save_auth_tokens`, `usage_get`, `server_info` |

`notebook_delete`、`source_delete`、`studio_delete` 和分享类等破坏性工具，除非传入 `confirm=True`，否则不会执行。Studio 生成也会先请求确认。

## 配置

所有设置都在 [`cordis.patch.yml`](cordis.patch.yml)：

```yaml
- insert:
    - id: gemini-notebook
      name: '@deepseek-ai/dsh-mcp-manager/server'
      config:
        serverName: gemini-notebook
        transport: stdio
        command: notebooklm-mcp   # 各平台都从 PATH 查找
        args: ['--transport', 'stdio']
        env:
          NOTEBOOKLM_HL: en
          NOTEBOOKLM_QUERY_TIMEOUT: '150'
        toolCallTimeoutMs: 180000
    - id: gemini-notebook-account
      name: './src/index.js'      # 插件页账号区：一键安装/登录/重启 MCP 服务
```

常见改动：

| 目的 | 改动 |
|---|---|
| **减少上下文占用**（55 个工具 schema 会随每次请求发送） | 在 `env` 下加 `NOTEBOOKLM_DISABLED_GROUPS: studio,sharing,research` |
| 隐藏或显示单个工具 | `NOTEBOOKLM_DISABLED_TOOLS` / `NOTEBOOKLM_ENABLED_TOOLS` |
| 免安装运行（通过 `uvx`） | `command: uvx`，`args: ['--from', 'notebooklm-mcp-cli', 'notebooklm-mcp']` |
| 二进制不在 `PATH` 上 | 把 `command` 改成完整路径：`which notebooklm-mcp`（Windows 用 `where notebooklm-mcp`）的输出 |
| 产物下载目录 | `NOTEBOOKLM_DOWNLOAD_DIR: /path/to/dir` |
| 界面与生成内容的语言 | `NOTEBOOKLM_HL: de`（任意 BCP-47 标签，例如 `es-419`） |
| NotebookLM 企业版 | `NOTEBOOKLM_BASE_URL`, `NOTEBOOKLM_PROJECT_ID`, `NOTEBOOKLM_LOCATION` |

工具分组：`notebooks_read`, `notebooks_manage`, `sources_read`, `sources_manage`, `chat`,
`query_multi`, `organization`, `automation`, `notes`, `auth`, `server`, `sharing`, `research`, `studio`。

DSH 会从服务器环境中剔除看起来像密钥的变量（`*TOKEN*`、`*KEY*` 等）。Google 登录信息保存在 `~/.notebooklm-mcp-cli`；
如果执行过 `nlm auth storage set protected`，它会以加密形式保存。

## 故障排查

| 现象 | 处理 |
|---|---|
| 插件激活失败 | 在终端确认 `notebooklm-mcp --help` 能运行（Windows 用 `where notebooklm-mcp`，其他系统用 `which notebooklm-mcp`），或修正 `command` |
| `Invalid port: ':1]'` 或 `auth_status: unverified` | 你的 `NO_PROXY` / `no_proxy` 里含有 `[::1]`，`httpx` 会把它误解析成端口 `:1]`。删掉 `[::1]` 这一项（保留 `localhost,127.0.0.1,::1`），然后重新加载插件或重启 DSH |
| `auth_status: stale` 或认证报错 | 运行 `nlm login`，然后调用 `refresh_auth` 或重新加载插件 |
| 大笔记本查询超时 | 调大 `NOTEBOOKLM_QUERY_TIMEOUT` 和 `toolCallTimeoutMs`，或改用 `notebook_query_start` + `notebook_query_status` |
| 限流 / 配额报错 | 让智能体调用 `usage_get`；NotebookLM 按约 5 小时的滚动窗口加每周上限计量 |
| 服务器版本过旧 | `uv tool upgrade notebooklm-mcp-cli`，然后重新加载插件 |

## 常见问题

**怎么在 DeepSeek Harness 里用 NotebookLM？**
安装 `notebooklm-mcp-cli`，运行 `nlm login`，再在 DSH 里安装本插件包，智能体就获得了整套 Gemini Notebook 工具。

**这是 Google 或 DeepSeek 的官方项目吗？**
不是，这是社区 DSH 插件。MCP 服务器来自 [jacob-bd/gemini-notebook-mcp-cli](https://github.com/jacob-bd/gemini-notebook-mcp-cli)，使用未公开的 NotebookLM API。

**能在 Claude Code、Cursor 或 Codex 里用吗？**
本插件包只适用于 DeepSeek Harness。其他智能体请使用上游的 `nlm setup` 向导。

**能从 DSH 生成 NotebookLM 播客（音频概览）吗？**
可以。让智能体创建音频产物，它会轮询 `studio_status`，再用 `download_artifact` 下载结果。

**支持多个 Google 账号吗？**
支持。运行 `nlm login --profile work`，然后让智能体调用 `profile(action="switch", name="work")`。

## 工作原理

```
DeepSeek Harness 智能体
   └─ @deepseek-ai/dsh-mcp-manager/server  （本 bundle 的 cordis.patch.yml 插入的行 "gemini-notebook"）
        └─ stdio ─► notebooklm-mcp  （Python，notebooklm-mcp-cli）
                      └─ HTTPS ─► Gemini Notebook / NotebookLM（你的 Google 会话）
   └─ gemini-notebook-account  （行 gemini-notebook-account：插件页账号区，装/登录后重启上面的服务）
```

仓库结构：

| 文件 | 作用 |
|---|---|
| `package.json` | bundle 清单（`dsh.bundle.patch`） |
| `cordis.patch.yml` | 插入 MCP 服务行与账号区行 |
| `src/index.js` | 插件页账号区：一键安装 `nlm`、浏览器登录、重启并监控 MCP 服务 |
| `locale/*.json` | DSH 插件管理器里显示的名称和简介 |
| `icon.svg` | 插件图标 —— Gemini Notebook 官方标志（仅图形部分，重新裁成方形） |
| `README.md` | 中文说明（默认） |
| `README.en.md` | 英文说明 |

## 致谢与声明

- MCP 服务器与命令行：[jacob-bd/gemini-notebook-mcp-cli](https://github.com/jacob-bd/gemini-notebook-mcp-cli)（MIT）。
- 智能体框架：[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)。
- 插件图标：取自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gemini_Notebook_logo.svg) 的 Gemini Notebook 官方标志（标注为公有领域），仅保留图形部分并重新裁成方形。
- 更多 DSH 插件：[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) · [GitHub 话题 `dsh-plugin`](https://github.com/topics/dsh-plugin)。

NotebookLM、Gemini 与 Gemini Notebook 标志均为 Google LLC 的商标。本项目与 Google、DeepSeek 无关。
上游服务器使用可能变化的未公开 API，使用方式可能不符合 Google 的服务条款，风险自负。

## 许可证

[MIT](LICENSE)
