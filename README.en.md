<p align="center">
  <img src="icon.svg" width="96" height="96" alt="Gemini Notebook for DeepSeek Harness">
</p>

<h1 align="center">DSH Gemini Notebook plugin</h1>

<p align="center">
  <b>Use Google NotebookLM / Gemini Notebook from the DeepSeek Harness (DSH) agent</b><br>
  55 tools for notebooks, sources, Q&amp;A, research, podcasts, video, slides, quizzes and more.
</p>

<p align="center">
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img alt="DeepSeek Harness plugin" src="https://img.shields.io/badge/DeepSeek%20Harness-dsh--plugin-4f7cf7"></a>
  <a href="https://modelcontextprotocol.io"><img alt="MCP" src="https://img.shields.io/badge/MCP-stdio-9b59e6"></a>
  <a href="https://pypi.org/project/notebooklm-mcp-cli/"><img alt="notebooklm-mcp-cli on PyPI" src="https://img.shields.io/pypi/v/notebooklm-mcp-cli?label=notebooklm-mcp-cli"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-green"></a>
</p>

<p align="center">
  English | <a href="README.md">简体中文</a>
</p>

---

**dsh-gemini-notebook** connects [notebooklm-mcp-cli](https://github.com/jacob-bd/gemini-notebook-mcp-cli) (the `nlm` CLI and the `notebooklm-mcp` server) to the DSH agent: one MCP server registration plus a **"Connect Gemini Notebook"** account section on the Plugins page that installs the CLI, opens the browser sign-in, (re)starts the MCP server automatically and shows its live status. Once installed, just ask: *"create a notebook about quantum computing, add these URLs and generate a podcast."*

## Features

- 📚 **Notebooks & sources**: create and manage notebooks; add URLs, YouTube, pasted text, Drive docs and local files (PDF, DOCX, audio, images and more).
- 💬 **Q&A & research**: answers grounded in your sources with citations, across notebooks too; fast or deep web research and Drive search with import.
- 🎙️ **Studio**: podcasts, videos, slide decks, infographics, reports, quizzes, flashcards, mind maps, data tables and interactive reports, with downloads.
- 🗂️ **Organize & share**: notes, labels, collections, tags, aliases, batch operations and pipelines; public links and collaborator invites.
- 👤 **Accounts**: multiple Google profiles, usage quota checks, NotebookLM Enterprise.

## Requirements

| Requirement | Notes |
|---|---|
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) | Desktop app or `dsh web` (default profiles include Plugin Manager) |
| `notebooklm-mcp-cli` | Provides `nlm` and `notebooklm-mcp`; install with pip, pipx or uv |
| Python 3.10+ | The **Install CLI** button uses `pip` inside a private virtual environment (`~/.dsh/dsh-gemini-notebook/venv`); when no usable Python exists it falls back to [uv](https://docs.astral.sh/uv/) (and reports a clear failure if neither is installed) |
| A Google account | With access to [NotebookLM](https://notebooklm.google.com) |

Tested with DSH `0.2.3-alpha.4` (`dsh web`) on Windows and `notebooklm-mcp-cli` `0.19.2`.

## Installation

### 1. Install the plugin bundle

Ask the agent (the session needs the `plugin_manager` tool, e.g. Creator mode):

> Install the DSH bundle from github:atorber/dsh-gemini-notebook

Or install `github:atorber/dsh-gemini-notebook` from the **Plugins** page in DSH. You can also clone the repo first and ask the agent to install that directory, which lets you edit the config first. **Config (`cordis.patch.yml`) edits hot-reload; edits to the plugin's own source (`src/index.js`) need a DSH restart.**

### 2. One-click install and sign-in (Plugins page account section)

Find the **"Connect Gemini Notebook"** section on this plugin's **Plugins** page and use its buttons to install and sign in without running commands manually. The install lands in the plugin's **private virtual environment** at `~/.dsh/dsh-gemini-notebook/venv` (relocate it with `DSH_HOME`), so the global Python stays untouched, and Uninstall removes only that directory.

1. **Install CLI**: builds the private environment with `pip install notebooklm-mcp-cli`, falling back to `uv tool install` when no usable Python is found. It then (re)starts the MCP server.
2. **Log in**: the button runs `nlm login` and shows the browser authorization link in the section; sign in to Google once and the MCP server restarts automatically.
3. The section then reads "Installed (version) · Logged in" and "MCP server connected (N tools)".

Manual fallback if the one-click install fails (the private environment first; a global install works too):

```bash
# Option 1: build the private environment with your own Python
python -m venv ~/.dsh/dsh-gemini-notebook/venv
~/.dsh/dsh-gemini-notebook/venv/bin/pip install notebooklm-mcp-cli   # Windows: venv\Scripts\pip

# Option 2: install globally (keep nlm and notebooklm-mcp on DSH's PATH)
pip install notebooklm-mcp-cli
# or pipx install notebooklm-mcp-cli / uv tool install notebooklm-mcp-cli

nlm login                            # opens a browser; sign in to Google once
nlm login --check                    # should print "Authentication valid!"
```

### 3. Verify

Ask the agent: *"Call gemini-notebook server_info and list my notebooks."* It should report `auth_status: configured` and 55 visible tools.

## Usage examples

- "List my Gemini Notebook notebooks."
- "Create a notebook called *AI Strategy Research* and add https://example.com/article as a source."
- "Do deep research on *cloud marketplace trends* and import the cited sources."
- "What are the key findings in my *Product Research* notebook? Cite the sources."
- "Generate a deep-dive podcast from this notebook and download it when it's ready."
- "Create a slide deck, then revise slide 3 to be more concise."

## Available tools

The 55 tools are exposed as `mcp__gemini-notebook__<name>` in groups: notebooks (read/manage), sources (read/manage), chat & query, Studio, research, notes, organization, automation, sharing, and account. Destructive tools (`notebook_delete`, `source_delete`, `studio_delete`, sharing) do nothing unless `confirm=True` is passed; Studio generation also asks for confirmation.

## Configuration

All settings are in [`cordis.patch.yml`](cordis.patch.yml):

```yaml
- insert:
    - id: gemini-notebook
      name: '@deepseek-ai/dsh-mcp-manager/server'
      config:
        serverName: gemini-notebook
        transport: stdio
        # Static launcher: editable everywhere, no machine-specific path in the file
        command: node
        args: ['-e', '…']   # resolves the private venv's notebooklm-mcp first, then falls back to PATH
        env:
          NOTEBOOKLM_HL: en
          NOTEBOOKLM_QUERY_TIMEOUT: '150'
        toolCallTimeoutMs: 180000
    - id: gemini-notebook-account
      name: './src/index.js'      # Plugins-page account section: one-click install/login/restart
```

Common changes:

| Goal | Change |
|---|---|
| Reduce context usage (55 tool schemas go with every request) | Add `NOTEBOOKLM_DISABLED_GROUPS: studio,sharing,research` under `env` (groups: notebooks_read, notebooks_manage, sources_read, sources_manage, chat, query_multi, organization, automation, notes, auth, server, sharing, research, studio) |
| Hide or show single tools | `NOTEBOOKLM_DISABLED_TOOLS` / `NOTEBOOKLM_ENABLED_TOOLS` |
| Run without installing | `command: uvx`, `args: ['--from', 'notebooklm-mcp-cli', 'notebooklm-mcp']` (drop the `-e` launcher) |
| Binary in neither `PATH` nor the private venv | Point the launcher's path at the binary (output of `where` / `which notebooklm-mcp`) |
| Other | `NOTEBOOKLM_DOWNLOAD_DIR` download folder; `NOTEBOOKLM_HL` UI language; `NOTEBOOKLM_BASE_URL` / `PROJECT_ID` / `LOCATION` for Enterprise |

DSH scrubs secret-looking variables (`*TOKEN*`, `*KEY*`, …) from the server's environment. The Google login lives in `~/.notebooklm-mcp-cli` (encrypt it with `nlm auth storage set protected`).

## Troubleshooting

| Symptom | Fix |
|---|---|
| Plugin fails to activate | Check that `notebooklm-mcp --help` works (`where` / `which notebooklm-mcp`), or fix `command` |
| `Invalid port: ':1]'` or `auth_status: unverified` | Your `NO_PROXY` / `no_proxy` contains `[::1]`, which httpx misparses; remove that entry (keep `localhost,127.0.0.1,::1`) and reload the plugin |
| `auth_status: stale` | Run `nlm login`, then call `refresh_auth` or reload the plugin |
| Queries time out on large notebooks | Raise `NOTEBOOKLM_QUERY_TIMEOUT` and `toolCallTimeoutMs`, or use `notebook_query_start` + `notebook_query_status` |
| Rate-limit / quota errors | Ask the agent to call `usage_get` (rolling ~5 h window plus a weekly cap) |
| Old server version | Upgrade with the original installer: `uv tool upgrade notebooklm-mcp-cli`, `pipx upgrade notebooklm-mcp-cli` or `pip install --upgrade notebooklm-mcp-cli`, then reload the plugin |

## FAQ

**Does it work with Claude Code, Cursor or Codex?**
This bundle is for DeepSeek Harness only. For other agents, use upstream's `nlm setup` wizard.

**Does it support multiple Google accounts?**
Yes. Run `nlm login --profile work`, then have the agent call `profile(action="switch", name="work")`.

**Can I generate a podcast and download it?**
Yes. Ask the agent to create an audio artifact; it polls `studio_status` and downloads the result with `download_artifact`.

## How it works

```
DeepSeek Harness agent
   └─ @deepseek-ai/dsh-mcp-manager/server  (row "gemini-notebook", from cordis.patch.yml)
        └─ stdio ─► notebooklm-mcp  (Python, notebooklm-mcp-cli)
                      └─ HTTPS ─► Gemini Notebook / NotebookLM (your Google session)
   └─ gemini-notebook-account  (Plugins-page account section; installs/logs in and restarts the server above)
```

Repository layout: `package.json` (bundle manifest) · `cordis.patch.yml` (MCP server row + account-section row) · `src/index.js` (account section) · `locale/*.json` (title and description) · `icon.svg` (icon) · `README.md` / `README.en.md`.

## Credits and disclaimer

- MCP server and CLI: [jacob-bd/gemini-notebook-mcp-cli](https://github.com/jacob-bd/gemini-notebook-mcp-cli) (MIT).
- Agent harness: [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness).
- Icon: the Gemini Notebook logomark from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gemini_Notebook_logo.svg) (public domain), cropped to the symbol and re-framed as a square.
- More DSH plugins: [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin).

NotebookLM, Gemini and the Gemini Notebook logo are trademarks of Google LLC. This project is not affiliated with Google or DeepSeek. The upstream server uses undocumented APIs that may change, and use may not match Google's Terms of Service. Use it at your own risk.

## License

[MIT](LICENSE)
