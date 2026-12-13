/**
 * One-click install, login, and MCP startup for Gemini Notebook, as the plugin's account section on
 * the Plugins page (`ctx.cliAccounts`) plus one managed MCP server row (`@deepseek-ai/dsh-mcp-manager/server`,
 * declared in `cordis.patch.yml`).
 *
 * What the plugin does:
 *
 * 1. Account section "Connect Gemini Notebook": `check` reads the `nlm` CLI's version and login state
 *    (`nlm --version`, `nlm login --check`); `install` downloads the CLI with `uv tool install notebooklm-mcp-cli`
 *    (which also installs the `notebooklm-mcp` MCP server command); `login` runs `nlm login` and offers its
 *    browser link on the page; `uninstall` removes the tool. A successful `install` or `login` restarts the
 *    managed `gemini-notebook` MCP server, and the server's live status shows in the section's notes.
 * 2. MCP server row: `cordis.patch.yml` registers `gemini-notebook` with the MCP manager, so the server is
 *    restartable from a management surface and can be switched off with the row's own `disabled` field.
 *
 * The `nlm` executable is resolved at activation: `~/.local/bin` (where `uv tool` places it) first, then the
 * PATH. `uv` is resolved the same way, so a machine without `uv` reports it from the `install` failure text.
 *
 * Function plugin (named exports, no default export).
 *
 * @module dsh-gemini-notebook/account
 */

import { accessSync, constants } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'

/** Where `uv tool` puts executables on every platform. */
const uvToolBin = () => join(homedir(), '.local', 'bin')

/** The `nlm` executable as `uv tool` names it on this platform. */
const nlmInToolBin = () => join(uvToolBin(), process.platform === 'win32' ? 'nlm.exe' : 'nlm')

/** The `uv` executable as `uv tool` names it on this platform. */
const uvInToolBin = () => join(uvToolBin(), process.platform === 'win32' ? 'uv.exe' : 'uv')

/** Whether an executable exists at a path. */
function executableExists(path) {
  try {
    accessSync(path, constants.F_OK)
    return true
  } catch {
    return false
  }
}

/**
 * Resolve an executable's absolute path: the `uv tool` bin first, then every PATH directory.
 * @param name - the program's name, such as `nlm`.
 * @param toolPath - the name's `uv tool` path.
 * @returns the first existing path, or the `uv tool` path so the CLI context still names where
 *   `install` will place the executable.
 */
function resolveExecutablePath(name, toolPath) {
  if (executableExists(toolPath)) return toolPath
  const dirs = (process.env.PATH ?? '').split(delimiter)
  const nameOnPlatform = process.platform === 'win32' ? `${name}.exe` : name
  for (const dir of dirs) {
    if (dir === '') continue
    const candidate = join(dir, nameOnPlatform)
    if (executableExists(candidate)) return candidate
  }
  return toolPath
}

/** The account the Plugins page shows: where the CLI and the MCP server stand, without credentials. */
const account = {
  installed: false,
  executable: '',
  version: '',
  authenticated: false,
  server: 'unknown',
  lastError: '',
}

/** Refresh `installed` from the filesystem. */
function refreshInstalled() {
  account.executable = nlmExecutable()
  account.installed = executableExists(account.executable)
}

/** The `nlm` executable as resolved at activation. */
const nlmExecutable = () => executablePath

/** The `uv` executable as resolved at activation. */
const uvExecutable = () => uvPath

/** Resolve `nlm` and `uv` once at activation. */
const executablePath = resolveExecutablePath('nlm', nlmInToolBin())
const uvPath = resolveExecutablePath('uv', uvInToolBin())

/** The managed MCP server this account restarts; the row in `cordis.patch.yml` uses the same name. */
const SERVER_NAME = 'gemini-notebook'

/** The plugin's dictionaries; every key the section shows. */
const dictionaries = {
  en: {
    'title': 'Connect Gemini Notebook',
    'hint': 'Installs the notebooklm-mcp-cli (nlm) with uv, logs in to NotebookLM in the browser, and starts the local MCP server.',
    'activation.title': 'Install and connect',
    'activation.body': 'Install downloads notebooklm-mcp-cli from PyPI with uv (it also places the notebooklm-mcp server command), and login opens the browser to sign in to Google.',
    'activation.connect': 'Install',
    'install.label': 'Install CLI',
    'install.notice': 'Installed the notebooklm-mcp CLI.',
    'login.label': 'Log in',
    'login.notice': 'Logged in to NotebookLM.',
    'uninstall.label': 'Uninstall CLI',
    'uninstall.notice': 'Removed the notebooklm-mcp CLI.',
    'check.notice': 'Checked the notebooklm-mcp CLI.',
    'phase.checking': 'Checking',
    'phase.installing': 'Installing',
    'phase.authorizing': 'Waiting for the browser',
    'phase.uninstalling': 'Uninstalling',
    'status.not-installed': 'CLI not installed',
    'status.installed': 'Installed {version}',
    'status.authenticated': 'Logged in',
    'status.unauthenticated': 'Not logged in',
    'status.installed-versionless': 'Installed',
    'server.connected': 'MCP server connected ({count} tools)',
    'server.connecting': 'MCP server connecting',
    'server.off': 'MCP server off',
    'server.failed': 'MCP server failed',
    'confirm.uninstall.title': 'Uninstall the CLI?',
    'confirm.uninstall.body': 'This removes the notebooklm-mcp CLI and the notebooklm-mcp server command from uv tool. The MCP server stops working.',
    'confirm.uninstall.label': 'Uninstall',
    'failure.install': 'The install failed. Check that uv is installed (https://docs.astral.sh/uv/) and reachable, then retry.',
    'failure.login': 'The login failed or was closed before it finished. Run it again.',
    'failure.check': 'The CLI check failed. Reinstall it with the install button.',
    'failure.uninstall': 'The uninstall failed.',
  },
  zh: {
    'title': '连接 Gemini Notebook',
    'hint': '用 uv 安装 notebooklm-mcp-cli（nlm），在浏览器登录 NotebookLM，并启动本地 MCP 服务。',
    'activation.title': '安装并连接',
    'activation.body': '安装会用 uv 从 PyPI 下载 notebooklm-mcp-cli（同时放入 notebooklm-mcp 服务器命令）；登录会打开浏览器登录 Google。',
    'activation.connect': '安装',
    'install.label': '安装 CLI',
    'install.notice': '已安装 notebooklm-mcp CLI。',
    'login.label': '登录',
    'login.notice': '已登录 NotebookLM。',
    'uninstall.label': '卸载 CLI',
    'uninstall.notice': '已卸载 notebooklm-mcp CLI。',
    'check.notice': '已检查 notebooklm-mcp CLI。',
    'phase.checking': '正在检查',
    'phase.installing': '正在安装',
    'phase.authorizing': '等待浏览器授权',
    'phase.uninstalling': '正在卸载',
    'status.not-installed': 'CLI 未安装',
    'status.installed': '已安装（{version}）',
    'status.authenticated': '已登录',
    'status.unauthenticated': '未登录',
    'status.installed-versionless': '已安装',
    'server.connected': 'MCP 服务已连接（{count} 个工具）',
    'server.connecting': 'MCP 服务正在连接',
    'server.off': 'MCP 服务未运行',
    'server.failed': 'MCP 服务连接失败',
    'confirm.uninstall.title': '卸载 CLI？',
    'confirm.uninstall.body': '这会从 uv tool 移除 notebooklm-mcp CLI 与 notebooklm-mcp 服务器命令，MCP 服务将无法运行。',
    'confirm.uninstall.label': '卸载',
    'failure.install': '安装失败。请确认 uv 已安装（https://docs.astral.sh/uv/）且可用后重试。',
    'failure.login': '登录失败或未完成就关闭了，请重试。',
    'failure.check': 'CLI 检查失败，请用安装按钮重装。',
    'failure.uninstall': '卸载失败。',
  },
}

/** Restart the managed MCP server after its CLI or credentials changed; a restart failure is noted, not fatal. */
async function restartServer(control) {
  try {
    await ctxLocal.mcpManager.restart(SERVER_NAME)
  } catch (error) {
    account.lastError = `restart failed: ${String(error)}`
    control.publish({ ...account })
  }
}

/** The plugin's context, set in `apply`; restarts the MCP server outside an operation's own commands. */
let ctxLocal

/**
 * Apply: register the account and follow the managed server's status into the account view.
 * @param ctx - the row's plugin context, carrying `cliAccounts` and `mcpManager`.
 */
export function apply(ctx) {
  ctxLocal = ctx

  const registration = {
    name: 'gemini-notebook',
    packageName: 'dsh-gemini-notebook',
    cli: { product: 'NotebookLM', program: 'nlm', executable: executablePath },
    account,
    check: 'check',
    cancellable: ['installing', 'authorizing', 'uninstalling'],
    authorizationHosts: ['accounts.google.com', 'notebooklm.google.com', 'google.com'],
    /**
     * Carry out one operation. `install`/`login` restart the MCP server on success; failures publish the
     * account with `lastError` set and rethrow for the Service's failure reporting.
     */
    async perform(kind, control, signal) {
      if (kind === 'install') await install(control, signal)
      else if (kind === 'login') await login(control, signal)
      else if (kind === 'uninstall') await uninstall(control, signal)
      else if (kind === 'check') await check(control, signal)
      else throw new Error(`unknown operation ${kind}`)
    },
    dictionaries,
    operations(text) {
      return [
        { kind: 'install', notice: text('install.notice') },
        { kind: 'login', notice: text('login.notice') },
        { kind: 'uninstall', notice: text('uninstall.notice') },
      ]
    },
    copy(text) {
      return {
        title: text('title'),
        hint: text('hint'),
        activation: {
          title: text('activation.title'),
          body: text('activation.body'),
          connect: text('activation.connect'),
        },
      }
    },
    present(view, text) {
      const current = view.account
      if (view.operation !== undefined) {
        return { phase: 'connecting', status: text('phase.' + view.operation.phase), buttons: [], notes: [] }
      }
      const buttons = []
      if (!current.installed) {
        buttons.push({ label: text('install.label'), command: { kind: 'start', operation: 'install' }, variant: 'primary' })
      } else {
        buttons.push({ label: text('login.label'), command: { kind: 'start', operation: 'login' }, variant: current.authenticated ? 'ghost' : 'primary' })
        buttons.push({
          label: text('uninstall.label'),
          command: { kind: 'start', operation: 'uninstall' },
          confirm: { title: text('confirm.uninstall.title'), body: text('confirm.uninstall.body'), label: text('confirm.uninstall.label') },
        })
      }
      const notes = []
      if (current.server === 'connected') {
        notes.push({ text: text('server.connected', { count: String(current.toolCount) }) })
      } else if (current.server === 'connecting') {
        notes.push({ text: text('server.connecting') })
      } else if (current.server === 'failed') {
        notes.push({ text: text('server.failed') })
      }
      if (current.installed && current.authenticated && current.server === 'connected') {
        return {
          phase: 'connected',
          status: text('status.installed', { version: current.version || '' }) + ' · ' + text('status.authenticated'),
          buttons, notes,
        }
      }
      if (current.installed) {
        return {
          phase: 'disconnected',
          status: text(current.version === '' ? 'status.installed-versionless' : 'status.installed', { version: current.version || '' })
            + ' · ' + text(current.authenticated ? 'status.authenticated' : 'status.unauthenticated'),
          buttons, notes,
        }
      }
      return { phase: 'unavailable', status: text('status.not-installed'), buttons, notes }
    },
  }

  const handle = ctx.cliAccounts.register(registration)

  /** Fold one server status into the account the page shows. */
  const publishServerStatus = (status) => {
    const state = status.state
    if (state === 'connected') { account.server = 'connected'; account.toolCount = status.toolCount }
    else if (state === 'connecting' || state === 'reconnecting') account.server = 'connecting'
    else if (state === 'disabled') account.server = 'off'
    else account.server = state === 'failed' ? 'failed' : 'off'
    handle.publish({ ...account })
  }

  /** Publish the server's current status once, then on every change. */
  const publishCurrent = () => {
    const view = ctx.mcpManager.list().find(server => server.name === SERVER_NAME)
    if (view !== undefined) publishServerStatus(view.status)
  }
  publishCurrent()
  const stop = ctx.on('mcp-manager/status', (name, status) => {
    if (name === SERVER_NAME) publishServerStatus(status)
  })

  ctx.effect(() => () => { stop(); void handle.dispose() })
}

/** The `install` operation: download the CLI with `uv tool install`. */
async function install(control, signal) {
  control.stage('installing')
  if (!executableExists(uvPath)) {
    control.publish({ ...account, lastError: 'uv is not installed' })
    throw new Error('uv is not installed')
  }
  const result = await control.run('install', ['tool', 'install', 'notebooklm-mcp-cli'], signal)
  if (result.exitCode !== 0) {
    control.publish({ ...account, lastError: `install failed with exit code ${String(result.exitCode)}` })
    throw new Error('install failed')
  }
  refreshInstalled()
  control.publish({ ...account, lastError: '' })
  await restartServer(control)
}

/** The `login` operation: open the browser to authenticate. */
async function login(control, signal) {
  control.stage('authorizing')
  const result = await control.run('login', ['login'], signal, {
    awaitsUser: true,
    onLine: (stream, line) => {
      if (stream === 'stdout' && /^https:\/\//.test(line)) control.offer(line.trim())
    },
  })
  if (result.exitCode !== 0) {
    control.publish({ ...account, lastError: `login failed with exit code ${String(result.exitCode)}` })
    throw new Error('login failed')
  }
  account.authenticated = true
  control.publish({ ...account, lastError: '' })
  await restartServer(control)
}

/** The `uninstall` operation: remove the tool from `uv tool`. */
async function uninstall(control, signal) {
  control.stage('uninstalling')
  const result = await control.run('uninstall', ['tool', 'uninstall', 'notebooklm-mcp-cli'], signal)
  if (result.exitCode !== 0) {
    control.publish({ ...account, lastError: `uninstall failed with exit code ${String(result.exitCode)}` })
    throw new Error('uninstall failed')
  }
  account.installed = false
  account.authenticated = false
  account.version = ''
  control.publish({ ...account })
}

/** The `check` operation: read the CLI's version and whether its login is usable. */
async function check(control, signal) {
  control.stage('checking')
  refreshInstalled()
  if (!account.installed) {
    control.publish({ ...account, lastError: 'nlm is not installed' })
    return
  }
  const version = await control.run('check', ['--version'], signal)
  if (version.exitCode !== 0) {
    control.publish({ ...account, lastError: `nlm --version failed with exit code ${String(version.exitCode)}` })
    return
  }
  account.version = version.stdout.trim()
  const auth = await control.run('check', ['login', '--check'], signal)
  account.authenticated = auth.exitCode === 0
  control.publish({ ...account, lastError: '' })
}
