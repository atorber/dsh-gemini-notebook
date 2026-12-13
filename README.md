<p align="center">
  <img src="icon.svg" width="96" height="96" alt="DSH Gemini Notebook插件">
</p>

<h1 align="center">DSH Gemini Notebook插件</h1>

<p align="center">
  <b>在 DeepSeek Harness（DSH）智能体里使用 Google NotebookLM / Gemini Notebook</b><br>
  55 个工具：笔记本、来源、问答、研究、播客、视频、幻灯片、测验等。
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

**dsh-gemini-notebook** 把 [notebooklm-mcp-cli](https://github.com/jacob-bd/gemini-notebook-mcp-cli)（`nlm` 命令行 + `notebooklm-mcp` 服务器）接入 DSH 智能体：一行 MCP 服务注册，加上插件页的 **「连接 Gemini Notebook」账号区**——一键安装 CLI、浏览器登录、自动（重新）启动 MCP 服务并显示实时状态。装好后可以直接说 *「建一个量子计算笔记本，把这几个链接加进去，再生成一期播客」*。

## 功能

- 📚 **笔记本与来源**：创建/管理笔记本；添加 URL、YouTube、文本、Drive 文档、本地文件（PDF、DOCX、音频、图片等）。
- 💬 **问答与研究**：只依据来源作答并附引用，可跨笔记本；快速/深度网络研究与 Drive 搜索并导入来源。
- 🎙️ **Studio**：播客、视频、幻灯片、信息图、报告、测验、闪卡、思维导图、数据表、交互式报告，生成后下载。
- 🗂️ **整理与分享**：笔记、标签、集合、别名、批量与流水线；公开链接与协作者邀请。
- 👤 **账号**：多 Google 账号切换、用量配额查询、NotebookLM 企业版。

## 环境要求

| 要求 | 说明 |
|---|---|
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) | 桌面应用或 `dsh web`（默认 profile 已含插件管理器） |
| `notebooklm-mcp-cli` | 提供 `nlm` 与 `notebooklm-mcp`；支持 pip、pipx、uv 安装 |
| Python 3.10+ | 「安装 CLI」按钮用 `pip` 在独立虚拟环境（`~/.dsh/dsh-gemini-notebook/venv`）里装 CLI；本机没有可用 Python 时自动改用 [uv](https://docs.astral.sh/uv/)（若也没装则安装失败并提示） |
| Google 账号 | 能访问 [NotebookLM](https://notebooklm.google.com) |

已在 Windows 上的 DSH `0.2.3-alpha.4`（`dsh web`）和 `notebooklm-mcp-cli` `0.19.2` 验证。

## 安装

### 1. 安装插件包

对智能体说（会话需有 `plugin_manager` 工具，如 Creator 模式）：

> 安装 DSH bundle：github:atorber/dsh-gemini-notebook

或在 DSH **Plugins（插件）** 页填入 `github:atorber/dsh-gemini-notebook` 安装；也可先克隆本地再让智能体安装该目录（方便先改配置）。**配置（`cordis.patch.yml`）改动会热重载；插件自身源码 `src/index.js` 的改动需要重启 DSH 才生效。**

### 2. 一键安装 CLI 并登录（插件页账号区）

在 **Plugins** 页找到本插件的 **「连接 Gemini Notebook」** 账号区，点按钮即可安装并登录，无需手动敲命令。安装落在**插件私有的虚拟环境** `~/.dsh/dsh-gemini-notebook/venv`（可用 `DSH_HOME` 改根目录），不污染全局 Python；卸载按钮只删这个目录。

1. **安装 CLI**：用 `pip install notebooklm-mcp-cli` 建好私有环境；本机没有可用 Python 时自动回退到 `uv tool install`。装完自动（重新）启动 MCP 服务。
2. **登录**：按钮运行 `nlm login` 并在账号区给出浏览器授权链接，登录一次 Google 后自动重启 MCP 服务。
3. 账号区随后显示「已安装（版本）· 已登录」和「MCP 服务已连接（N 个工具）」。

一键安装失败时的手动备选（私有环境优先，全局安装也可以）：

```bash
# 方式一：用本机 Python 建独立环境
python -m venv ~/.dsh/dsh-gemini-notebook/venv
~/.dsh/dsh-gemini-notebook/venv/bin/pip install notebooklm-mcp-cli   # Windows: venv\Scripts\pip

# 方式二：全局安装（确保 nlm 与 notebooklm-mcp 在 DSH 的 PATH 中）
pip install notebooklm-mcp-cli
# 或 pipx install notebooklm-mcp-cli / uv tool install notebooklm-mcp-cli

nlm login                            # 浏览器登录一次 Google
nlm login --check                    # 应输出 "Authentication valid!"
```

### 3. 验证

让智能体：*「调用 gemini-notebook 的 server_info，并列出我的笔记本」*。应显示 `auth_status: configured` 与 55 个可见工具。

## 使用示例

- 「列出我的 Gemini Notebook 笔记本」
- 「创建『AI 战略研究』笔记本，把 https://example.com/article 加为来源」
- 「对『云市场趋势』做深度研究，导入被引用的来源」
- 「『产品研究』笔记本里有哪些关键发现？标注来源」
- 「用这个笔记本生成一期深度播客，完成后下载」
- 「生成一份幻灯片，把第 3 页改得更简洁」

## 可用工具

55 个工具以 `mcp__gemini-notebook__<name>` 提供，分为：笔记本（读/管理）、来源（读/管理）、对话与查询、Studio、研究、笔记、整理、自动化、分享、账号。破坏性工具（`notebook_delete`、`source_delete`、`studio_delete`、分享类）需 `confirm=True` 才执行，Studio 生成也会先请求确认。

## 配置

所有设置都在 [`cordis.patch.yml`](cordis.patch.yml)：

```yaml
- insert:
    - id: gemini-notebook
      name: '@deepseek-ai/dsh-mcp-manager/server'
      config:
        serverName: gemini-notebook
        transport: stdio
        # 静态启动器：跨平台可编辑，不在配置里写死机器相关路径
        command: node
        args: ['-e', '…']   # 运行时先找私有 venv 的 notebooklm-mcp，再回退到 PATH
        env:
          NOTEBOOKLM_HL: en
          NOTEBOOKLM_QUERY_TIMEOUT: '150'
        toolCallTimeoutMs: 180000
    - id: gemini-notebook-account
      name: './src/index.js'      # 插件页账号区：一键安装/登录/重启 MCP 服务
```

常用改动：

| 目的 | 改动 |
|---|---|
| 减少上下文占用（55 个工具 schema 随每次请求发送） | `env` 下加 `NOTEBOOKLM_DISABLED_GROUPS: studio,sharing,research`（可选组：notebooks_read、notebooks_manage、sources_read、sources_manage、chat、query_multi、organization、automation、notes、auth、server、sharing、research、studio） |
| 显隐单个工具 | `NOTEBOOKLM_DISABLED_TOOLS` / `NOTEBOOKLM_ENABLED_TOOLS` |
| 免安装运行 | `command: uvx`，`args: ['--from', 'notebooklm-mcp-cli', 'notebooklm-mcp']`（此时删掉原来的 `-e` 启动器） |
| 二进制不在 `PATH`、也不在私有 venv | 把启动器里的路径改成完整路径（`where` / `which notebooklm-mcp` 的输出） |
| 其他 | `NOTEBOOKLM_DOWNLOAD_DIR` 下载目录；`NOTEBOOKLM_HL` 界面语言；`NOTEBOOKLM_BASE_URL`/`PROJECT_ID`/`LOCATION` 企业版 |

DSH 会从服务器环境中剔除形似密钥的变量（`*TOKEN*`、`*KEY*` 等）。Google 登录信息保存在 `~/.notebooklm-mcp-cli`（可用 `nlm auth storage set protected` 加密）。

## 故障排查

| 现象 | 处理 |
|---|---|
| 插件激活失败 | 确认 `notebooklm-mcp --help` 能运行（`where` / `which notebooklm-mcp`），或修正 `command` |
| `Invalid port: ':1]'` 或 `auth_status: unverified` | `NO_PROXY` / `no_proxy` 含 `[::1]` 被 httpx 误解析；删掉该项（保留 `localhost,127.0.0.1,::1`）后重载插件 |
| `auth_status: stale` | 运行 `nlm login`，再调用 `refresh_auth` 或重载插件 |
| 大笔记本查询超时 | 调大 `NOTEBOOKLM_QUERY_TIMEOUT` 与 `toolCallTimeoutMs`，或改用 `notebook_query_start` + `notebook_query_status` |
| 限流 / 配额 | 让智能体调用 `usage_get`（约 5 小时滚动窗口 + 每周上限） |
| 服务器版本过旧 | 按原安装方式升级：`uv tool upgrade notebooklm-mcp-cli`、`pipx upgrade notebooklm-mcp-cli` 或 `pip install --upgrade notebooklm-mcp-cli`，然后重载插件 |

## 常见问题

**能在 Claude Code、Cursor 或 Codex 里用吗？**
本插件包只适用于 DeepSeek Harness；其他智能体请用上游的 `nlm setup` 向导。

**支持多个 Google 账号吗？**
支持。运行 `nlm login --profile work`，再让智能体调用 `profile(action="switch", name="work")`。

**能生成播客并下载吗？**
可以。让智能体创建音频产物，它会轮询 `studio_status`，再用 `download_artifact` 下载。

## 工作原理

```
DeepSeek Harness 智能体
   └─ @deepseek-ai/dsh-mcp-manager/server  （cordis.patch.yml 插入的行 "gemini-notebook"）
        └─ stdio ─► notebooklm-mcp  （Python，notebooklm-mcp-cli）
                      └─ HTTPS ─► Gemini Notebook / NotebookLM（你的 Google 会话）
   └─ gemini-notebook-account  （插件页账号区：装/登录后重启上面的服务）
```

仓库结构：`package.json`（bundle 清单）· `cordis.patch.yml`（MCP 服务行 + 账号区行）· `src/index.js`（账号区实现）· `locale/*.json`（名称与简介）· `icon.svg`（图标）· `README.md` / `README.en.md`。

## 致谢与声明

- MCP 服务器与命令行：[jacob-bd/gemini-notebook-mcp-cli](https://github.com/jacob-bd/gemini-notebook-mcp-cli)（MIT）。
- 智能体框架：[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)。
- 图标：取自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gemini_Notebook_logo.svg) 的 Gemini Notebook 官方标志（公有领域），仅保留图形并裁成方形。
- 更多 DSH 插件：[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)。

NotebookLM、Gemini 与 Gemini Notebook 标志均为 Google LLC 的商标，本项目与 Google、DeepSeek 无关。上游服务器使用可能变化的未公开 API，使用方式可能不符合 Google 的服务条款，风险自负。

## 许可证

[MIT](LICENSE)
