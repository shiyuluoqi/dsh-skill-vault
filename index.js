/**
 * dsh-skill-vault: Host skill provider for a continuously extensible skill collection.
 *
 * Skills come from two roots:
 *   - the user's vault directory (writable; new skills here are picked up live), and
 *   - the plugin's bundled `skills/` directory (shipped baseline).
 *
 * Besides the discovered sub-skills, the provider exposes a generated `skill-vault`
 * index skill whose body always lists the current sub-skills and explains how to
 * invoke and add them. The vault directory is watched, so adding or removing a
 * skill invalidates the registry catalog without restarting the app.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, watch as watchDirectory, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'

export const name = 'skill-vault'
export const inject = ['skills']

const PROVIDER_NAME = 'skill-vault'
const ROUTER_NAME = 'skill-vault'
const BUNDLED_RANK = 600
const USER_RANK = 350
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const BUNDLED_SKILLS_DIR = fileURLToPath(new URL('./skills', import.meta.url))
const ROUTER_DESCRIPTION = '技能库（Skill Vault）总入口：列出技能库内当前全部可调用的子技能及用途，并说明如何用 /子技能名 调用，以及如何向技能库目录新增子技能。'
const ROUTER_WHEN = '用户提到「技能库」「插件技能」「子技能」，或需要从多个已沉淀技能中选择、调用、新增子技能时加载。'

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function nonEmpty(value) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

function parseScalar(raw) {
  const v = raw.trim()
  if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) {
    return v.slice(1, -1).replace(/''/g, "'")
  }
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v.slice(1, -1).replace(/\\(["\\])/g, '$1').replace(/\\n/g, '\n')
  }
  return v
}

function parseFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/u.exec(text)
  if (!match) return undefined
  const body = text.slice(match[0].length).replace(/^\r?\n/, '')
  const lines = match[1].split(/\r?\n/)
  const data = {}
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    i += 1
    if (/^\s*$/.test(line) || /^\s*#/.test(line)) continue
    const pair = /^([A-Za-z0-9_-]+):(?:[ \t]+(.*))?$/.exec(line)
    if (!pair) continue
    const key = pair[1]
    const raw = (pair[2] ?? '').trim()
    if (/^[|>][+-]?$/.test(raw)) {
      const folded = raw.startsWith('>')
      const block = []
      while (i < lines.length && (lines[i].trim() === '' || /^[ \t]/.test(lines[i]))) {
        block.push(lines[i])
        i += 1
      }
      const indents = block.filter((l) => l.trim() !== '').map((l) => /^[ \t]*/.exec(l)[0].length)
      const indent = indents.length > 0 ? Math.min(...indents) : 0
      const content = block.map((l) => (l.trim() === '' ? '' : l.slice(indent))).join('\n')
      let value = folded ? content.replace(/[ \t]*\n[ \t]*/g, ' ').trim() : content
      if (raw.endsWith('-')) value = value.replace(/\n+$/, '')
      data[key] = value
      continue
    }
    data[key] = parseScalar(raw)
  }
  return { data, body }
}

function parseBoolValue(value) {
  const s = String(value).trim().toLowerCase()
  if (s === 'true' || s === 'yes' || s === 'on' || s === '1') return true
  if (s === 'false' || s === 'no' || s === 'off' || s === '0') return false
  return undefined
}

function readBool(data, keys) {
  for (const key of keys) {
    if (!(key in data)) continue
    const parsed = parseBoolValue(data[key])
    if (parsed === undefined) throw new Error('invalid boolean value for ' + key + ': ' + data[key])
    return parsed
  }
  return undefined
}

function loadSkillFile(filePath, kind) {
  const text = readFileSync(filePath, 'utf8')
  const parsed = parseFrontmatter(text)
  if (!parsed) throw new Error('missing YAML frontmatter')
  const data = parsed.data
  const skillName = typeof data.name === 'string' ? data.name.trim() : ''
  if (!SKILL_NAME.test(skillName)) throw new Error('invalid or missing skill name "' + skillName + '"')
  const description = typeof data.description === 'string' ? data.description.trim() : ''
  if (!description) throw new Error('missing description')
  const disableModel = readBool(data, ['disable-model-invocation', 'disableModelInvocation'])
  const userInvocable = readBool(data, ['user-invocable', 'userInvocable'])
  const rawWhen = data.whenToUse ?? data.when_to_use
  const whenToUse = typeof rawWhen === 'string' && rawWhen.trim() !== '' ? rawWhen.trim() : undefined
  return {
    name: skillName,
    description,
    ...(whenToUse !== undefined ? { whenToUse } : {}),
    invocation: {
      modelInvocable: disableModel === undefined ? true : !disableModel,
      userInvocable: userInvocable === undefined ? true : userInvocable,
    },
    content: parsed.body,
    filePath,
    dirPath: dirname(filePath),
    kind,
  }
}

function discoverRoot(ctx, root, kind) {
  const skills = []
  let entries
  try {
    entries = readdirSync(root, { withFileTypes: true })
  } catch (error) {
    if (error && error.code === 'ENOENT') return { skills, complete: true }
    ctx.logger?.warn?.('skill-vault: cannot read skill root ' + root + ': ' + errorMessage(error))
    return { skills, complete: false }
  }
  for (const entry of entries) {
    let filePath
    const fullPath = join(root, entry.name)
    if (entry.isDirectory()) {
      filePath = join(fullPath, 'SKILL.md')
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md') && entry.name.toLowerCase() !== 'skill.md') {
      filePath = fullPath
    } else {
      continue
    }
    try {
      const item = loadSkillFile(filePath, kind)
      if (item.name === ROUTER_NAME) {
        ctx.logger?.warn?.('skill-vault: skipped ' + filePath + ': name "' + ROUTER_NAME + '" is reserved for the generated index skill')
        continue
      }
      skills.push(item)
    } catch (error) {
      if (error && error.code === 'ENOENT') continue
      ctx.logger?.warn?.('skill-vault: skipped ' + filePath + ': ' + errorMessage(error))
    }
  }
  return { skills, complete: true }
}

function discover(ctx, roots) {
  const byName = new Map()
  let complete = true
  for (const root of roots) {
    const result = discoverRoot(ctx, root.dir, root.kind)
    if (!result.complete) complete = false
    for (const item of result.skills) {
      if (!byName.has(item.name)) byName.set(item.name, item)
    }
  }
  return { skills: [...byName.values()], complete }
}

function candidateOf(item) {
  return {
    name: item.name,
    description: item.description,
    ...(item.whenToUse !== undefined ? { whenToUse: item.whenToUse } : {}),
    invocation: item.invocation,
    provider: PROVIDER_NAME,
    source: item.kind === 'bundled' ? 'bundled' : 'custom',
    resourceBase: { kind: 'directory', path: item.dirPath },
    rank: item.kind === 'bundled' ? BUNDLED_RANK : USER_RANK,
    locator: { filePath: item.filePath, kind: item.kind },
    path: item.filePath,
  }
}

function definitionOf(item) {
  return {
    name: item.name,
    description: item.description,
    ...(item.whenToUse !== undefined ? { whenToUse: item.whenToUse } : {}),
    invocation: item.invocation,
    provider: PROVIDER_NAME,
    source: item.kind === 'bundled' ? 'bundled' : 'custom',
    resourceBase: { kind: 'directory', path: item.dirPath },
    content: item.content,
    path: item.filePath,
  }
}

function routerCandidate() {
  return {
    name: ROUTER_NAME,
    description: ROUTER_DESCRIPTION,
    whenToUse: ROUTER_WHEN,
    invocation: { modelInvocable: true, userInvocable: true },
    provider: PROVIDER_NAME,
    source: 'custom',
    resourceBase: { kind: 'opaque', description: '技能库索引由插件动态生成，无附带资源文件' },
    rank: USER_RANK,
    locator: { router: true },
  }
}

function renderRouter(skills, userDir) {
  const sorted = [...skills].sort((a, b) => a.name.localeCompare(b.name))
  const lines = []
  lines.push('# 技能库（Skill Vault）')
  lines.push('')
  lines.push('技能库插件把多个独立子技能收在一个可扩展的集合里。技能库内当前共有 ' + sorted.length + ' 个子技能：')
  lines.push('')
  if (sorted.length === 0) lines.push('（暂无子技能）')
  for (const skill of sorted) {
    const origin = skill.kind === 'bundled' ? '内置' : '技能库目录'
    lines.push('- `' + skill.name + '`（' + origin + '）：' + skill.description + (skill.whenToUse ? ' 适用：' + skill.whenToUse : ''))
  }
  lines.push('')
  lines.push('## 调用子技能')
  lines.push('')
  lines.push('- 用户输入：在消息里写 `/子技能名`（例如 `/my-skill`），DSH 会把该子技能的说明直接注入本轮对话。')
  lines.push('- 模型调用：用 `skill` 工具加载子技能的精确名称，再按返回的说明执行；一个任务需要多个子技能时逐个加载。')
  lines.push('- 页面入口：在左侧「插件」→「技能库」页面的「子技能」区域可浏览全部子技能，点「在新对话中使用」即可带着 `/子技能名 ` 进入「技能库」预设会话。')
  lines.push('- 直接对话：左侧栏「技能库」入口打开任务页，选子技能、填任务和产出文件夹后发送，会自动新建本预设对话执行，并要求把全部成果保存到该产出文件夹下的本次子目录。')
  lines.push('- 这个入口只提供索引；它不会自动加载任何子技能的正文，也不会自动执行任何技能。')
  lines.push('')
  lines.push('## 持续添加子技能（无需重启或重装）')
  lines.push('')
  lines.push('- 技能库目录（用户可写区）：`' + userDir + '`')
  lines.push('- 目录型：`<kebab-case-name>/SKILL.md`；单文件型：`<kebab-case-name>.md`。')
  lines.push('- `SKILL.md` 以 YAML frontmatter 开头，至少包含 `name`（kebab-case）与 `description`（一句话说明用途）；可选 `whenToUse`、`user-invocable`、`disable-model-invocation`。')
  lines.push('- 保存后技能库自动发现并刷新目录；已有对话在下一步即可看到新子技能。与内置技能同名时，技能库目录中的版本覆盖内置版本。')
  lines.push('- 用户也可以说「把 xx 技能加入技能库」：助手按上述格式写入技能库目录；写入前先确认名称与用途，不覆盖同名技能。')
  return lines.join('\n')
}

/** Send one JSON response. */
function sendJson(res, status, value) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(value))
}

/** Read a bounded JSON request body. */
function readJsonBody(req, limit = 200_000) {
  return new Promise((resolvePromise, rejectPromise) => {
    const chunks = []
    let size = 0
    let done = false
    req.on('data', (chunk) => {
      if (done) return
      size += chunk.length
      if (size > limit) {
        done = true
        rejectPromise(new Error('request body too large'))
        try { req.destroy() } catch {}
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (done) return
      done = true
      const text = Buffer.concat(chunks).toString('utf8').trim()
      if (!text) return resolvePromise({})
      try { resolvePromise(JSON.parse(text)) } catch { rejectPromise(new Error('invalid JSON body')) }
    })
    req.on('error', (error) => { if (!done) { done = true; rejectPromise(error) } })
  })
}

/** Local-time folder stamp `YYYYMMDD-HHmmss`. */
function localStamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return String(date.getFullYear()) + pad(date.getMonth() + 1) + pad(date.getDate()) + '-' + pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds())
}

/**
 * Register the vault skill provider and watch its roots.
 * @param ctx Cordis context with the skills service.
 * @param config Optional `skillsDir`, `bundledSkillsDir`, `dshHome`.
 */
export function apply(ctx, config) {
  const cfg = config && typeof config === 'object' ? config : {}
  const dshHome = nonEmpty(cfg.dshHome) ?? nonEmpty(process.env.DSH_HOME) ?? join(homedir(), '.dsh')
  const userDir = nonEmpty(cfg.skillsDir) !== undefined ? resolve(nonEmpty(cfg.skillsDir)) : join(dshHome, 'skill-vault', 'skills')
  const bundledDir = nonEmpty(cfg.bundledSkillsDir) !== undefined ? resolve(nonEmpty(cfg.bundledSkillsDir)) : BUNDLED_SKILLS_DIR
  const configuredWorkspace = nonEmpty(cfg.workspaceDir)
  let workspaceDir
  if (configuredWorkspace !== undefined) {
    workspaceDir = resolve(configuredWorkspace)
  } else {
    let fallback
    try { fallback = ctx.get('workingDirectory')?.defaultDirectory } catch {}
    workspaceDir = typeof fallback === 'string' && fallback !== '' ? resolve(fallback) : process.cwd()
  }
  const defaultOutputRoot = nonEmpty(cfg.outputRoot) !== undefined ? resolve(nonEmpty(cfg.outputRoot)) : join(workspaceDir, 'skill-vault-output')
  const presetId = 'skill-vault'
  const roots = [
    { dir: userDir, kind: 'user' },
    { dir: bundledDir, kind: 'bundled' },
  ]
  let invalidate = () => {}

  const provider = {
    name: PROVIDER_NAME,
    list: async (options) => {
      options?.signal?.throwIfAborted?.()
      const result = discover(ctx, roots)
      const candidates = [routerCandidate(), ...result.skills.map(candidateOf)]
      return result.complete ? candidates : { candidates, complete: false }
    },
    get: async (candidate, options) => {
      options?.signal?.throwIfAborted?.()
      if (!candidate || typeof candidate !== 'object') return undefined
      const locator = candidate.locator
      if (locator && locator.router === true) {
        const result = discover(ctx, roots)
        return {
          name: ROUTER_NAME,
          description: ROUTER_DESCRIPTION,
          whenToUse: ROUTER_WHEN,
          invocation: { modelInvocable: true, userInvocable: true },
          provider: PROVIDER_NAME,
          source: 'custom',
          resourceBase: { kind: 'opaque', description: '技能库索引由插件动态生成，无附带资源文件' },
          content: renderRouter(result.skills, userDir),
        }
      }
      const filePath = locator && typeof locator.filePath === 'string' ? locator.filePath : undefined
      if (!filePath) return undefined
      let item
      try {
        item = loadSkillFile(filePath, locator.kind === 'bundled' ? 'bundled' : 'user')
      } catch (error) {
        if (error && error.code === 'ENOENT') { invalidate(); return undefined }
        throw error
      }
      if (item.name !== candidate.name) { invalidate(); return undefined }
      return definitionOf(item)
    },
  }

  ctx.skills.registerProvider((control) => {
    invalidate = () => control.invalidate()
    return provider
  })

  const skillsPayload = () => {
    const result = discover(ctx, roots)
    const skills = result.skills
      .map((item) => ({
        name: item.name,
        description: item.description,
        ...(item.whenToUse !== undefined ? { whenToUse: item.whenToUse } : {}),
        source: item.kind === 'bundled' ? 'bundled' : 'user',
        modelInvocable: item.invocation.modelInvocable,
        userInvocable: item.invocation.userInvocable,
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
    return {
      ok: true,
      complete: result.complete,
      directory: userDir,
      bundledDirectory: bundledDir,
      preset: presetId,
      workspaceDir,
      outputRoot: defaultOutputRoot,
      skills: [
        {
          name: ROUTER_NAME,
          description: ROUTER_DESCRIPTION,
          whenToUse: ROUTER_WHEN,
          source: 'index',
          modelInvocable: true,
          userInvocable: true,
        },
        ...skills,
      ],
    }
  }

  ctx.inject(['webServer', 'sessionController'], (webCtx) => {
    const skillsRoute = {
      kind: 'exact',
      auth: 'required',
      path: '/api/skill-vault/skills',
      handler: (req, res) => {
        const method = req && typeof req.method === 'string' ? req.method.toUpperCase() : 'GET'
        if (method !== 'GET' && method !== 'HEAD') {
          res.statusCode = 405
          res.setHeader('allow', 'GET, HEAD')
          res.end()
          return
        }
        let body
        try {
          body = JSON.stringify(skillsPayload())
          res.statusCode = 200
        } catch (error) {
          body = JSON.stringify({ ok: false, error: errorMessage(error) })
          res.statusCode = 500
        }
        res.setHeader('content-type', 'application/json; charset=utf-8')
        res.setHeader('cache-control', 'no-store')
        res.end(method === 'HEAD' ? undefined : body)
      },
    }

    const runRoute = {
      kind: 'exact',
      auth: 'required',
      path: '/api/skill-vault/run',
      handler: async (req, res) => {
        const method = req && typeof req.method === 'string' ? req.method.toUpperCase() : 'POST'
        if (method !== 'POST') {
          res.statusCode = 405
          res.setHeader('allow', 'POST')
          res.end()
          return
        }
        try {
          const payload = await readJsonBody(req)
          const sessionController = webCtx.get('sessionController')
          if (sessionController === undefined) throw new Error('会话服务不可用（sessionController 未挂载）')
          const skillName = typeof payload.skill === 'string' && payload.skill.trim() !== '' ? payload.skill.trim() : ROUTER_NAME
          const task = typeof payload.task === 'string' ? payload.task.trim() : ''
          if (!task) throw new Error('任务内容不能为空')
          if (task.length > 20000) throw new Error('任务内容过长（最多 20000 字）')
          let callable = null
          if (skillName === ROUTER_NAME) {
            callable = { name: ROUTER_NAME, userInvocable: true }
          } else {
            callable = discover(ctx, roots).skills.find((item) => item.name === skillName) ?? null
          }
          if (callable === null) throw new Error('技能库中找不到子技能：' + skillName)
          if (callable.invocation ? !callable.invocation.userInvocable : !callable.userInvocable) throw new Error('该子技能不可由用户调用：' + skillName)
          const rawRoot = typeof payload.outputRoot === 'string' && payload.outputRoot.trim() !== '' ? payload.outputRoot.trim() : defaultOutputRoot
          if (!isAbsolute(rawRoot)) throw new Error('产出文件夹必须是绝对路径：' + rawRoot)
          const outputRoot = resolve(rawRoot)
          mkdirSync(outputRoot, { recursive: true })
          const stamp = localStamp()
          let runDir = join(outputRoot, skillName + '-' + stamp)
          let suffix = 2
          while (true) {
            try { mkdirSync(runDir); break } catch (error) {
              if (error && error.code === 'EEXIST' && suffix < 100) { runDir = join(outputRoot, skillName + '-' + stamp + '-' + suffix); suffix += 1; continue }
              throw error
            }
          }
          let workspaceId
          try {
            const registry = typeof webCtx.get === 'function' ? webCtx.get('workspaceRegistry') : undefined
            if (registry && typeof registry.findByMainDirectory === 'function') {
              const found = await registry.findByMainDirectory(workspaceDir)
              if (Array.isArray(found) && found.length > 0 && found[0] && typeof found[0].id === 'string') workspaceId = found[0].id
            }
          } catch {}
          let created
          try {
            const request = { agentPreset: presetId, sessionId: 'session-' + randomUUID() }
            created = workspaceId !== undefined
              ? await sessionController.create({ ...request, workspaceId })
              : await sessionController.create({ ...request, cwd: workspaceDir })
          } catch (error) {
            throw new Error('无法创建技能库对话：' + errorMessage(error))
          }
          const sessionId = created && created.sessionId
          if (typeof sessionId !== 'string' || sessionId === '') throw new Error('会话创建失败：没有返回 sessionId')
          const promptText = [
            '/' + skillName,
            task,
            '',
            '【技能库任务约定】',
            '本次任务由技能库页面发起，请加载上面的子技能并完成用户任务。',
            '本次任务的产出文件夹（已创建）：' + runDir,
            '请把所有产出（新建或修改的文件、表格、报告、图片、脚本等）统一保存到这个文件夹：',
            runDir,
            '- 需要读取的原始资料留在原位，不要移动或删除原文件。',
            '- 产出文件放在这个文件夹内，最终答复列出产出文件和绝对路径。',
            '- 如果用户或技能要求保存到别处，也请在该文件夹内保留一份副本并说明。',
          ].join('\n')
          try {
            await sessionController.prompt({ requestId: randomUUID(), sessionId, mode: 'queue', content: [{ type: 'text', text: promptText }] }, new AbortController().signal)
          } catch (error) {
            throw new Error('任务发送失败：' + errorMessage(error))
          }
          const shortTask = task.replace(/\s+/g, ' ').slice(0, 30)
          try {
            await sessionController.rename({ sessionId, title: '技能库 · ' + skillName + (shortTask ? ' · ' + shortTask : '') })
          } catch {}
          try {
            const stampText = new Date().toLocaleString('zh-CN', { hour12: false })
            writeFileSync(join(runDir, '任务说明.md'), [
              '# 技能库任务',
              '',
              '- 子技能：' + skillName,
              '- 创建时间：' + stampText,
              '- 会话：' + sessionId,
              '- 产出文件夹：' + runDir,
              '',
              '## 任务内容',
              '',
              task,
              '',
            ].join('\n'), 'utf8')
          } catch {}
          sendJson(res, 200, { ok: true, sessionId, runDir, outputRoot, skill: skillName, preset: presetId })
        } catch (error) {
          sendJson(res, 400, { ok: false, error: errorMessage(error) })
        }
      },
    }

    const openFolderRoute = {
      kind: 'exact',
      auth: 'required',
      path: '/api/skill-vault/open-folder',
      handler: async (req, res) => {
        const method = req && typeof req.method === 'string' ? req.method.toUpperCase() : 'POST'
        if (method !== 'POST') {
          res.statusCode = 405
          res.setHeader('allow', 'POST')
          res.end()
          return
        }
        try {
          const payload = await readJsonBody(req)
          const rawPath = typeof payload.path === 'string' ? payload.path.trim() : ''
          if (!rawPath) throw new Error('文件夹路径不能为空')
          if (!isAbsolute(rawPath)) throw new Error('文件夹必须是绝对路径：' + rawPath)
          const folder = resolve(rawPath)
          mkdirSync(folder, { recursive: true })
          if (!statSync(folder).isDirectory()) throw new Error('路径不是文件夹：' + folder)
          const platform = process.platform
          const command = platform === 'win32' ? 'explorer.exe' : platform === 'darwin' ? 'open' : 'xdg-open'
          const child = spawn(command, [folder], { detached: true, stdio: 'ignore', windowsHide: false })
          child.on('error', () => {})
          child.unref()
          sendJson(res, 200, { ok: true, path: folder })
        } catch (error) {
          sendJson(res, 400, { ok: false, error: errorMessage(error) })
        }
      },
    }

    webCtx.effect(() => webCtx.webServer.register(skillsRoute), 'skill-vault: skills page data')
    webCtx.effect(() => webCtx.webServer.register(openFolderRoute), 'skill-vault: open output folder')
    webCtx.effect(() => webCtx.webServer.register(runRoute), 'skill-vault: task launcher')
  })

  ctx.effect(() => {
    let closed = false
    let debounceTimer
    let retryTimer
    const watchers = new Map()

    const refresh = () => {
      if (closed) return
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        debounceTimer = undefined
        if (!closed) invalidate()
      }, 120)
      debounceTimer.unref?.()
    }

    const ensureWatcher = (dir) => {
      if (closed || watchers.has(dir)) return true
      try {
        mkdirSync(dir, { recursive: true })
        if (!statSync(dir).isDirectory()) return false
        const watcher = watchDirectory(dir, { recursive: true, persistent: false }, refresh)
        watcher.on('error', (error) => {
          try { watcher.close() } catch {}
          watchers.delete(dir)
          ctx.logger?.warn?.('skill-vault: watcher for ' + dir + ' failed: ' + errorMessage(error))
          retryTimers()
          refresh()
        })
        watchers.set(dir, watcher)
        return true
      } catch (error) {
        ctx.logger?.warn?.('skill-vault: cannot watch ' + dir + ': ' + errorMessage(error))
        return false
      }
    }

    const stopRetry = () => {
      if (retryTimer !== undefined) { clearInterval(retryTimer); retryTimer = undefined }
    }

    const retryTimers = () => {
      if (closed || retryTimer !== undefined) return
      retryTimer = setInterval(() => {
        let allReady = true
        for (const root of roots) {
          if (!ensureWatcher(root.dir)) allReady = false
        }
        if (allReady) stopRetry()
      }, 2000)
      retryTimer.unref?.()
    }

    let allReady = true
    for (const root of roots) {
      if (!ensureWatcher(root.dir)) allReady = false
    }
    if (!allReady) retryTimers()

    return () => {
      closed = true
      clearTimeout(debounceTimer)
      stopRetry()
      for (const watcher of watchers.values()) {
        try { watcher.close() } catch {}
      }
      watchers.clear()
    }
  }, 'skill-vault watchers')
}
