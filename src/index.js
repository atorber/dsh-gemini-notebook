/**
 * One-click install, login, and MCP startup for Gemini Notebook, as the plugin's account section on
 * the Plugins page (`ctx.cliAccounts`) plus one managed MCP server row (`@deepseek-ai/dsh-mcp-manager/server`,
 * declared in `cordis.patch.yml`).
 *
 * What the plugin does:
 *
 * 1. Account section "Connect Gemini Notebook": `check` reads the `nlm` CLI's version and login state
 *    (`nlm --version`, `nlm login --check`); `install` creates a private Python environment and installs the CLI
 *    with `pip` (falling back to `uv`), which also installs the `notebooklm-mcp` server command; `login` runs
 *    `nlm login` and offers its browser link on the page; `uninstall` removes the private environment. A
 *    successful `install` or `login` restarts the managed `gemini-notebook` MCP server, and the server's live
 *    status shows in the section's notes.
 * 2. MCP server row: `cordis.patch.yml` declares `gemini-notebook` for the MCP manager with a static
 *    `node -e` launcher, so the row stays editable and the server is restartable from the management surface.
 *    This plugin never registers the server itself, because the static row already owns that name.
 *
 * The `nlm` executable is resolved from this plugin's private environment first, then the PATH; every
 * check resolves it again so a CLI installed elsewhere (for example a global `pip install`) counts as
 * installed. Python and `uv` are resolved the same way, so a machine without either reports it from
 * the `install` failure text.
 *
 * Function plugin (named exports, no default export).
 *
 * @module dsh-gemini-notebook/account
 */

import { accessSync, constants, mkdirSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'

/**
 * A private, stable install directory kept beside this plugin's user data.
 * Resolved from the DSH home directory: `DSH_HOME` when the Harness sets it, otherwise `~/.dsh`,
 * so the venv lands where every DSH profile already keeps its data and the static MCP launcher in
 * `cordis.patch.yml` (which reads the same variable) can find it.
 */
const installRoot = () => join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'dsh-gemini-notebook')

/** Scripts directory for a Python virtual environment. */
const scriptsDir = () => join(installRoot(), 'venv', process.platform === 'win32' ? 'Scripts' : 'bin')

/** Executable path in this plugin's private environment. */
const privateExecutable = (name) => join(scriptsDir(), process.platform === 'win32' ? `${name}.exe` : name)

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
 * Resolve an executable's absolute path: this plugin's private environment first, then PATH.
 * @param name - the program's name, such as `nlm`.
 * @param privatePath - the name's private-environment path.
 * @returns the first existing path, or the private path where install will place it.
 */
function resolveExecutablePath(name, privatePath) {
  if (executableExists(privatePath)) return privatePath
  const dirs = (process.env.PATH ?? '').split(delimiter)
  const nameOnPlatform = process.platform === 'win32' ? `${name}.exe` : name
  for (const dir of dirs) {
    if (dir === '') continue
    const candidate = join(dir, nameOnPlatform)
    if (executableExists(candidate)) return candidate
  }
  return privatePath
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

/**
 * Resolve the CLI again: the private environment first, then PATH.
 * @returns whether an `nlm` executable exists now.
 */
function locateCli() {
  executablePath = resolveExecutablePath('nlm', privateExecutable('nlm'))
  return executableExists(executablePath)
}

/** Refresh `installed` from the filesystem. */
function refreshInstalled() {
  account.installed = locateCli()
  account.executable = executablePath
}

/** The `nlm` executable as resolved at activation. */
const nlmExecutable = () => executablePath

/** Where the CLI was last found; `locateCli` refreshes it, install points it at the private venv. */
let executablePath = resolveExecutablePath('nlm', privateExecutable('nlm'))

/** The managed MCP server this account restarts; the row in `cordis.patch.yml` uses the same name. */
const SERVER_NAME = 'gemini-notebook'

/** The plugin's dictionaries; every key the section shows. */
const dictionaries = {
  en: {
    'title': 'Connect Gemini Notebook',
    'hint': 'Installs notebooklm-mcp-cli with pip (uv fallback) in a private Python environment, logs in to NotebookLM, and starts the local MCP server.',
    'activation.title': 'Install and connect',
    'activation.body': 'Install downloads notebooklm-mcp-cli from PyPI with pip (uv fallback) in a private environment; login opens the browser to sign in to Google.',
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
    'confirm.uninstall.body': 'This removes the private Python environment containing nlm and the notebooklm-mcp server command. The MCP server stops working.',
    'confirm.uninstall.label': 'Uninstall',
    'failure.install': 'The install failed. Check that Python 3 is installed and reachable, then retry.',
    'failure.detail': 'Install detail: {detail}',
    'failure.login': 'The login failed or was closed before it finished. Run it again.',
    'failure.check': 'The CLI check failed. Reinstall it with the install button.',
    'failure.uninstall': 'The uninstall failed.',
    'note.last-error': 'Last error: {detail}',
  },
  zh: {
    'title': '连接 Gemini Notebook',
    'hint': '优先用 pip（失败时用 uv）在独立 Python 环境安装 notebooklm-mcp-cli（nlm），登录 NotebookLM 并启动本地 MCP 服务。',
    'activation.title': '安装并连接',
    'activation.body': '安装优先用 pip，失败后尝试 uv，从 PyPI 下载 notebooklm-mcp-cli 到独立环境；登录会打开浏览器登录 Google。',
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
    'confirm.uninstall.body': '这会删除包含 nlm 和 notebooklm-mcp 服务命令的独立 Python 环境，MCP 服务将无法运行。',
    'confirm.uninstall.label': '卸载',
    'failure.install': '安装失败。请确认 Python 3 已安装且可用后重试。',
    'failure.detail': '安装详情：{detail}',
    'failure.login': '登录失败或未完成就关闭了，请重试。',
    'failure.check': 'CLI 检查失败，请用安装按钮重装。',
    'failure.uninstall': '卸载失败。',
    'note.last-error': '上次错误：{detail}',
  },
}

/**
 * Join localized fragments language by language.
 * `text(...)` returns an object keyed by language, so `a + ' · ' + b` would render as `[object Object] · [object Object]`.
 * @param parts - the localized fragments, in order.
 * @param separator - placed between the fragments in every language.
 * @returns one localized value with the fragments joined.
 */
function joinText(parts, separator = ' · ') {
  const languages = new Set(parts.flatMap((part) => Object.keys(part)))
  const joined = {}
  for (const language of languages) {
    joined[language] = parts.map((part) => part[language] ?? part.en ?? '').join(separator)
  }
  return joined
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
  locateCli()

  const registration = {
    name: 'gemini-notebook',
    packageName: 'dsh-gemini-notebook',
    cli: { product: 'NotebookLM', program: 'nlm', executable: nlmExecutable() },
    prepare: {
      phase: 'installing',
      unprepared: { installed: false, executable: '', version: '', authenticated: false, server: 'unknown', lastError: '' },
      ready: () => locateCli(),
      async run() {
        if (!locateCli()) throw new Error('NotebookLM CLI is not installed. Use the Install button on the Plugins page.')
      },
    },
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
        if (!current.authenticated) {
          buttons.push({ label: text('login.label'), command: { kind: 'start', operation: 'login' }, variant: 'primary' })
        }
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
      if (current.lastError !== undefined && current.lastError !== '') {
        notes.push({ text: text('note.last-error', { detail: current.lastError }) })
      }
      if (current.installed && current.authenticated && current.server === 'connected') {
        return {
          phase: 'connected',
          status: joinText([
            text(current.version === '' ? 'status.installed-versionless' : 'status.installed', { version: current.version || '' }),
            text('status.authenticated'),
          ]),
          buttons, notes,
        }
      }
      if (current.installed) {
        return {
          phase: 'disconnected',
          status: joinText([
            text(current.version === '' ? 'status.installed-versionless' : 'status.installed', { version: current.version || '' }),
            text(current.authenticated ? 'status.authenticated' : 'status.unauthenticated'),
          ]),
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

/** The `install` operation: create a private venv and install the CLI with pip. */
async function install(control, signal) {
  control.stage('installing')
  const pythonPath = await findPython(signal)
  mkdirSync(installRoot(), { recursive: true })
  const venvPath = join(installRoot(), 'venv')
  rmSync(venvPath, { recursive: true, force: true })
  try {
    const venv = await runExecutable(pythonPath, ['-m', 'venv', venvPath], signal)
    if (venv.exitCode !== 0) throw new Error(`venv creation failed with exit code ${String(venv.exitCode)}`)
    const venvPython = join(scriptsDir(), process.platform === 'win32' ? 'python.exe' : 'python')
    let pipError
    try {
      const pip = await runExecutable(venvPython, ['-m', 'pip', 'install', 'notebooklm-mcp-cli'], signal)
      if (pip.exitCode !== 0) throw new Error(`pip install failed with exit code ${String(pip.exitCode)}${outputDetail(pip)}`)
    } catch (error) {
      signal.throwIfAborted()
      pipError = error
      const uv = await resolveOptional('uv', signal)
      if (uv === undefined) throw new Error(`pip failed and uv is unavailable.${String(pipError)}`)
      const uvVenv = await runExecutable(uv, ['venv', venvPath, '--python', pythonPath], signal)
      if (uvVenv.exitCode !== 0) throw new Error(`pip failed; uv venv failed with exit code ${String(uvVenv.exitCode)}${outputDetail(uvVenv)}`)
      const uvPip = await runExecutable(uv, ['pip', 'install', '--python', venvPython, 'notebooklm-mcp-cli'], signal)
      if (uvPip.exitCode !== 0) throw new Error(`pip and uv pip failed (exit ${String(uvPip.exitCode)})${outputDetail(uvPip)}`)
    }
  } catch (error) {
    signal.throwIfAborted()
    rmSync(venvPath, { recursive: true, force: true })
    account.lastError = String(error)
    control.publish({ ...account })
    throw error
  }
  executablePath = privateExecutable('nlm')
  refreshInstalled()
  control.publish({ ...account, lastError: '' })
  await restartServer(control)
}

/** Find Python 3 in the DSH subprocess environment. */
async function findPython(signal) {
  const candidates = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python']
  let lastError
  for (const candidate of candidates) {
    try {
      const path = await ctxLocal.subprocess.resolveExecutable(candidate, undefined, signal)
      const result = await runExecutable(path, ['-c', 'import sys; print(sys.version_info.major)'], signal)
      if (result.exitCode === 0 && result.stdout.trim() === '3') return path
    } catch (error) {
      lastError = error
    }
  }
  throw new Error('Python 3 is not installed or not on DSH PATH', { cause: lastError })
}

/** Run a non-account executable without routing it through the registered nlm command. */
async function runExecutable(executable, args, signal, env) {
  const handle = ctxLocal.subprocess.spawn({
    argv: [executable, ...args], cwd: homedir(),
    stdio: { stdin: 'ignore', stdout: { maxBytes: 1024 * 1024 }, stderr: { maxBytes: 1024 * 1024 } },
    graceMs: 1000, signal,
    ...env === undefined ? {} : { env },
  })
  try {
    const result = await handle.done
    signal.throwIfAborted()
    return { ...result, stdout: handle.collected.stdout?.readFrom(0).text ?? '', stderr: handle.collected.stderr?.readFrom(0).text ?? '' }
  } finally {
    handle.terminate()
    await handle.waitForExit()
  }
}

const outputDetail = (result) => {
  const detail = result.stderr?.trim() || result.stdout?.trim()
  return detail === '' ? '' : `: ${detail.slice(-2000)}`
}

/**
 * Environment overrides for the `nlm` child. DSH's proxy overlay always adds the loopback entries
 * `localhost,127.0.0.1,::1,[::1]` to `NO_PROXY`, and this CLI's Python HTTP client parses the
 * bracketed entry as a port (`InvalidURL: Invalid port: ':1]'`), which turns a valid login into
 * "not logged in". Drop the bracketed entries and keep the rest of the bypass list and the proxies.
 * @returns the override, or `undefined` when there is nothing to drop.
 */
function cliEnv() {
  const raw = process.env.NO_PROXY ?? process.env.no_proxy
  if (raw === undefined) return undefined
  const cleaned = raw.split(',').map(entry => entry.trim()).filter(entry => entry !== '' && !entry.startsWith('[')).join(',')
  if (cleaned === raw) return undefined
  return { NO_PROXY: cleaned, no_proxy: cleaned }
}

async function resolveOptional(command, signal) {
  try { return await ctxLocal.subprocess.resolveExecutable(command, undefined, signal) } catch { return undefined }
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

/** The `uninstall` operation: remove this plugin's private Python environment. */
async function uninstall(control, signal) {
  control.stage('uninstalling')
  rmSync(join(installRoot(), 'venv'), { recursive: true, force: true })
  account.authenticated = false
  account.version = ''
  refreshInstalled()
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
  const env = cliEnv()
  try {
    const version = await runExecutable(executablePath, ['--version'], signal, env)
    if (version.exitCode !== 0) {
      control.publish({ ...account, lastError: `nlm --version failed with exit code ${String(version.exitCode)}` })
      return
    }
    account.version = version.stdout.trim()
    const auth = await runExecutable(executablePath, ['login', '--check'], signal, env)
    account.authenticated = auth.exitCode === 0
    control.publish({ ...account, lastError: '' })
  } catch (error) {
    signal.throwIfAborted()
    control.publish({ ...account, lastError: String(error) })
    throw error
  }
}
