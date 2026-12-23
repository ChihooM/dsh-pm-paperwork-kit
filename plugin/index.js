import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

export const name = 'pm-paperwork-plugin'
export const inject = ['tools']

function makeTool(options) {
  const properties = {}
  const required = []
  const parameters = options.parameters || {}
  for (const [key, spec] of Object.entries(parameters)) {
    properties[key] = {
      type: spec.type || 'string',
      description: spec.description || '',
    }
    if (spec.required) required.push(key)
  }
  return {
    name: options.name,
    description: options.description,
    parameters: {
      type: 'object',
      properties,
      required,
      additionalProperties: false,
    },
    output: {
      schema: options.output.schema,
      render: options.output.render,
    },
    async execute(args) {
      return options.execute(args)
    },
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_CONFIG_PATH = path.join(__dirname, 'default-config.json')
const PANEL_HTML_PATH = path.join(__dirname, 'public', 'index.html')

function resolveDataDir(config) {
  const configured = typeof config?.dataDir === 'string' ? config.dataDir.trim() : ''
  if (configured) {
    const expanded = configured.replace(/^~(?=$|[\\/])/, () => os.homedir())
    return path.resolve(expanded)
  }
  const dshHome = (process.env.DSH_HOME || '').trim() || path.join(os.homedir(), '.dsh')
  return path.join(dshHome, 'pm-paperwork')
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

function writeJson(file, value) {
  ensureDir(path.dirname(file))
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', 'utf8')
}

function deepMerge(base, patch) {
  if (Array.isArray(patch)) return patch
  if (patch && typeof patch === 'object' && base && typeof base === 'object' && !Array.isArray(base)) {
    const out = { ...base }
    for (const [key, value] of Object.entries(patch)) {
      out[key] = deepMerge(base[key], value)
    }
    return out
  }
  return patch
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags.map(String).map(s => s.trim()).filter(Boolean)
  return String(tags == null ? '' : tags).split(/[,，]/).map(s => s.trim()).filter(Boolean)
}

function readBody(req, limit = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('request body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function sendJson(res, status, value) {
  const body = JSON.stringify(value, null, 2)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function sendHtml(res, status, html) {
  const body = Buffer.from(html, 'utf8')
  res.writeHead(status, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': body.length,
  })
  res.end(body)
}

function sendText(res, status, text) {
  const body = Buffer.from(String(text), 'utf8')
  res.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': body.length,
  })
  res.end(body)
}

function pluginCatalog(ctx) {
  const skills = []
  const skillService = ctx.get('skills')
  if (skillService && typeof skillService.list === 'function') {
    // Intentionally left async; this helper is only called from an async route.
  }
  const plugins = []
  const loader = ctx.get('loader') || ctx.loader
  if (loader && typeof loader.entries === 'function') {
    for (const entry of loader.entries()) {
      if (entry.options?.group) continue
      plugins.push({
        id: entry.id,
        name: entry.options?.name || entry.options?.id || '',
        enabled: !entry.disabled,
        state: entry.fiber?.state == null ? null : String(entry.fiber.state),
      })
    }
  }
  return { skills, plugins }
}

async function buildCatalog(ctx) {
  const catalog = pluginCatalog(ctx)
  const skillService = ctx.get('skills')
  if (skillService && typeof skillService.list === 'function') {
    try {
      const list = await skillService.list()
      catalog.skills = list.map(skill => ({
        name: skill.name,
        description: skill.description,
        source: skill.source,
        provider: skill.provider,
        modelInvocable: skill.invocation?.modelInvocable,
        userInvocable: skill.invocation?.userInvocable,
        path: skill.path,
      }))
    } catch {
      catalog.skills = []
    }
  }
  return catalog
}

export function apply(ctx, config = {}) {
  const DATA_DIR = resolveDataDir(config)
  const CONFIG_PATH = path.join(DATA_DIR, 'config.json')
  const KNOWLEDGE_PATH = path.join(DATA_DIR, 'knowledge.jsonl')
  const TEMPLATES_DIR = path.join(DATA_DIR, 'templates')

  const ensureStore = () => {
    ensureDir(DATA_DIR)
    ensureDir(TEMPLATES_DIR)
    if (!fs.existsSync(CONFIG_PATH)) {
      const defaults = readJson(DEFAULT_CONFIG_PATH, {
        version: 1,
        aSources: { include: [], exclude: [] },
        bSources: { channels: [] },
        skills: { A: [], B: [], C: [], E: [] },
        templates: [],
        eDiagrams: [],
        notes: {},
      })
      writeJson(CONFIG_PATH, defaults)
    }
    if (!fs.existsSync(KNOWLEDGE_PATH)) fs.writeFileSync(KNOWLEDGE_PATH, '', 'utf8')
  }

  const readConfig = () => {
    ensureStore()
    return readJson(CONFIG_PATH, readJson(DEFAULT_CONFIG_PATH, {}))
  }

  const writeConfig = (next) => {
    ensureDir(DATA_DIR)
    writeJson(CONFIG_PATH, next)
    return next
  }

  const readKnowledge = () => {
    ensureStore()
    const lines = fs.readFileSync(KNOWLEDGE_PATH, 'utf8').split(/\r?\n/).filter(Boolean)
    const entries = []
    for (const line of lines) {
      try {
        const entry = JSON.parse(line)
        if (entry && typeof entry === 'object' && entry.id) entries.push(entry)
      } catch {
        // Ignore malformed historical lines; the UI reports the readable count.
      }
    }
    return entries
  }

  const writeKnowledge = (entries) => {
    ensureDir(DATA_DIR)
    const text = entries.map(entry => JSON.stringify(entry)).join('\n')
    fs.writeFileSync(KNOWLEDGE_PATH, text ? text + '\n' : '', 'utf8')
  }

  const addKnowledge = (input) => {
    const entries = readKnowledge()
    const now = new Date().toISOString()
    const id = input.id ? String(input.id) : `k_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`
    const existing = entries.findIndex(entry => entry.id === id)
    const entry = {
      id,
      title: String(input.title || 'Untitled').trim() || 'Untitled',
      content: String(input.content || ''),
      tags: normalizeTags(input.tags),
      type: String(input.type || 'note').trim() || 'note',
      source: String(input.source || '').trim(),
      createdAt: existing >= 0 ? entries[existing].createdAt : now,
      updatedAt: now,
    }
    if (existing >= 0) entries[existing] = entry
    else entries.push(entry)
    writeKnowledge(entries)
    return entry
  }

  const searchKnowledge = (query, limit = 10) => {
    const text = String(query == null ? '' : query).trim().toLowerCase()
    const max = Math.max(1, Math.min(50, Number(limit) || 10))
    const entries = readKnowledge()
    if (!text) return entries.slice().reverse().slice(0, max)
    const tokens = text.split(/\s+/).filter(Boolean)
    return entries.map(entry => {
      const hay = `${entry.title || ''} ${entry.content || ''} ${(entry.tags || []).join(' ')}`.toLowerCase()
      let score = 0
      for (const token of tokens) {
        if (hay.includes(token)) score += 1
        if (String(entry.title || '').toLowerCase().includes(token)) score += 2
        if ((entry.tags || []).some(tag => String(tag).toLowerCase().includes(token))) score += 1
      }
      return { entry, score }
    }).filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score || String(b.entry.updatedAt).localeCompare(String(a.entry.updatedAt)))
      .slice(0, max)
      .map(item => item.entry)
  }

  const templateFiles = () => {
    ensureStore()
    return fs.readdirSync(TEMPLATES_DIR, { withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => {
        const full = path.join(TEMPLATES_DIR, entry.name)
        const stat = fs.statSync(full)
        return { name: entry.name, size: stat.size, modifiedAt: stat.mtime.toISOString(), path: full }
      })
      .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
  }

  const addTemplateEntry = (input) => {
    const configValue = readConfig()
    const templates = Array.isArray(configValue.templates) ? configValue.templates : []
    const id = input.id ? String(input.id) : `t_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`
    const entry = {
      id,
      name: String(input.name || 'Untitled template').trim() || 'Untitled template',
      docType: String(input.docType || 'any').trim() || 'any',
      path: String(input.path || '').trim(),
      notes: String(input.notes || '').trim(),
    }
    const index = templates.findIndex(item => item.id === id)
    if (index >= 0) templates[index] = entry
    else templates.push(entry)
    configValue.templates = templates
    writeConfig(configValue)
    return entry
  }

  const removeTemplateEntry = (id) => {
    const configValue = readConfig()
    const templates = Array.isArray(configValue.templates) ? configValue.templates : []
    configValue.templates = templates.filter(item => item.id !== id)
    writeConfig(configValue)
    return configValue.templates
  }

  const saveUploadedTemplate = (filename, base64) => {
    const safeName = path.basename(String(filename || '').replace(/\\/g, '/')).replace(/[^\w.\-() \u4e00-\u9fff]/g, '_')
    if (!safeName || safeName.startsWith('.')) throw new Error('invalid filename')
    const buffer = Buffer.from(String(base64 || ''), 'base64')
    if (buffer.length > 20 * 1024 * 1024) throw new Error('template file is too large (max 20 MB)')
    ensureStore()
    const target = path.join(TEMPLATES_DIR, safeName)
    fs.writeFileSync(target, buffer)
    const stat = fs.statSync(target)
    return { name: safeName, size: stat.size, modifiedAt: stat.mtime.toISOString(), path: target }
  }

  const panelUrl = () => {
    const webServer = ctx.get('webServer') || ctx.webServer
    if (!webServer || typeof webServer.getOrigin !== 'function') return 'webServer unavailable'
    try {
      return `${webServer.getOrigin().replace(/\/$/, '')}/pm-paperwork/`
    } catch {
      return 'panel URL unavailable (web server is not bound yet)'
    }
  }

  // ---- Model-facing tools: available in every session of this host ----
  ctx.tools.register(makeTool({
    name: 'pm_config_get',
    description: 'Read the global PM Paperwork configuration: A/B sources, skills, templates, diagram skills, and notes.',
    parameters: {
      section: { type: 'string', required: false, description: 'Optional top-level section, e.g. aSources or bSources.' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      const configValue = readConfig()
      const value = args.section ? configValue[args.section] : configValue
      return JSON.stringify(value == null ? {} : value, null, 2)
    },
  }))

  ctx.tools.register(makeTool({
    name: 'pm_config_set',
    description: 'Merge a JSON patch into the global PM Paperwork configuration. Use this to change A/B sources, skills, templates, or diagram settings.',
    parameters: {
      section: { type: 'string', required: false, description: 'Optional top-level section to merge into.' },
      patch: { type: 'string', required: true, description: 'JSON object to merge. Arrays replace the previous array.' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      let patch
      try {
        patch = JSON.parse(String(args.patch || ''))
      } catch (error) {
        return JSON.stringify({ ok: false, error: `invalid JSON: ${error.message}` }, null, 2)
      }
      if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
        return JSON.stringify({ ok: false, error: 'patch must be a JSON object' }, null, 2)
      }
      const current = readConfig()
      if (args.section) {
        const section = String(args.section)
        current[section] = deepMerge(current[section] || {}, patch)
      } else {
        Object.assign(current, deepMerge(current, patch))
      }
      writeConfig(current)
      return JSON.stringify({ ok: true, config: current }, null, 2)
    },
  }))

  ctx.tools.register(makeTool({
    name: 'pm_catalog_get',
    description: 'List available skills, loaded plugins, and template files from the global PM Paperwork control center.',
    parameters: {},
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute() {
      const catalog = await buildCatalog(ctx)
      return JSON.stringify({ ...catalog, templateFiles: templateFiles(), dataDir: DATA_DIR }, null, 2)
    },
  }))

  ctx.tools.register(makeTool({
    name: 'pm_knowledge_search',
    description: 'Search the global PM Paperwork knowledge base by keywords in title, content, or tags.',
    parameters: {
      query: { type: 'string', required: true, description: 'Search query.' },
      limit: { type: 'number', required: false, description: 'Maximum results, 1-50, default 10.' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      return JSON.stringify(searchKnowledge(args.query, args.limit), null, 2)
    },
  }))

  ctx.tools.register(makeTool({
    name: 'pm_knowledge_add',
    description: 'Add or update an entry in the global PM Paperwork knowledge base.',
    parameters: {
      title: { type: 'string', required: true, description: 'Entry title.' },
      content: { type: 'string', required: true, description: 'Entry content.' },
      tags: { type: 'string', required: false, description: 'Comma-separated tags.' },
      type: { type: 'string', required: false, description: 'Entry type, e.g. insight, decision, template, competitor.' },
      source: { type: 'string', required: false, description: 'Source or artifact reference.' },
      id: { type: 'string', required: false, description: 'Optional existing entry id to update.' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      const entry = addKnowledge(args)
      return JSON.stringify({ ok: true, entry }, null, 2)
    },
  }))

  ctx.tools.register(makeTool({
    name: 'pm_knowledge_delete',
    description: 'Delete one entry from the global PM Paperwork knowledge base by id.',
    parameters: {
      id: { type: 'string', required: true, description: 'Knowledge entry id.' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      const entries = readKnowledge()
      const next = entries.filter(entry => entry.id !== String(args.id))
      writeKnowledge(next)
      return JSON.stringify({ ok: true, deleted: entries.length - next.length }, null, 2)
    },
  }))

  ctx.tools.register(makeTool({
    name: 'pm_panel_url',
    description: 'Return the URL of the global PM Paperwork control center.',
    parameters: {},
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute() {
      return panelUrl()
    },
  }))

  // ---- Browser control center: served by the host web server ----
  ctx.inject(['webServer'], (webCtx) => {
    const route = {
      kind: 'prefix',
      path: '/pm-paperwork',
      handler: async (req, res) => {
        try {
          const url = new URL(req.url || '/', 'http://localhost')
          const pathname = url.pathname.replace(/\/+$/, '') || '/pm-paperwork'
          const method = (req.method || 'GET').toUpperCase()

          if (method === 'GET' && (pathname === '/pm-paperwork' || pathname === '/pm-paperwork/index.html')) {
            try {
              const html = fs.readFileSync(PANEL_HTML_PATH, 'utf8')
              sendHtml(res, 200, html)
            } catch (error) {
              sendText(res, 500, `panel HTML missing: ${error.message}`)
            }
            return
          }

          if (pathname === '/pm-paperwork/api/health' && method === 'GET') {
            sendJson(res, 200, {
              ok: true,
              dataDir: DATA_DIR,
              configPath: CONFIG_PATH,
              knowledgePath: KNOWLEDGE_PATH,
              templatesDir: TEMPLATES_DIR,
              knowledgeCount: readKnowledge().length,
              panelUrl: panelUrl(),
            })
            return
          }

          if (pathname === '/pm-paperwork/api/config') {
            if (method === 'GET') {
              sendJson(res, 200, readConfig())
              return
            }
            if (method === 'PUT') {
              const body = JSON.parse(await readBody(req))
              if (!body || typeof body !== 'object' || Array.isArray(body)) {
                sendJson(res, 400, { ok: false, error: 'config must be a JSON object' })
                return
              }
              writeConfig(body)
              sendJson(res, 200, { ok: true, config: body })
              return
            }
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }

          if (pathname === '/pm-paperwork/api/catalog' && method === 'GET') {
            const catalog = await buildCatalog(ctx)
            sendJson(res, 200, { ...catalog, templateFiles: templateFiles(), dataDir: DATA_DIR })
            return
          }

          if (pathname === '/pm-paperwork/api/knowledge') {
            if (method === 'GET') {
              const query = url.searchParams.get('q') || ''
              const limit = Number(url.searchParams.get('limit') || 50)
              sendJson(res, 200, { items: searchKnowledge(query, limit), total: readKnowledge().length })
              return
            }
            if (method === 'POST') {
              const body = JSON.parse(await readBody(req))
              const entry = addKnowledge(body || {})
              sendJson(res, 200, { ok: true, entry })
              return
            }
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }

          if (pathname.startsWith('/pm-paperwork/api/knowledge/') && method === 'DELETE') {
            const id = decodeURIComponent(pathname.slice('/pm-paperwork/api/knowledge/'.length))
            const entries = readKnowledge()
            const next = entries.filter(entry => entry.id !== id)
            writeKnowledge(next)
            sendJson(res, 200, { ok: true, id, deleted: entries.length - next.length })
            return
          }

          if (pathname === '/pm-paperwork/api/templates') {
            if (method === 'GET') {
              sendJson(res, 200, {
                entries: Array.isArray(readConfig().templates) ? readConfig().templates : [],
                files: templateFiles(),
              })
              return
            }
            if (method === 'POST') {
              const body = JSON.parse(await readBody(req))
              const entry = addTemplateEntry(body || {})
              sendJson(res, 200, { ok: true, entry })
              return
            }
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }

          if (pathname === '/pm-paperwork/api/templates/upload' && method === 'POST') {
            const body = JSON.parse(await readBody(req))
            const file = saveUploadedTemplate(body?.filename, body?.base64)
            sendJson(res, 200, { ok: true, file })
            return
          }

          if (pathname.startsWith('/pm-paperwork/api/templates/entry/') && method === 'DELETE') {
            const id = decodeURIComponent(pathname.slice('/pm-paperwork/api/templates/entry/'.length))
            sendJson(res, 200, { ok: true, entries: removeTemplateEntry(id) })
            return
          }

          if (pathname === '/pm-paperwork/api/templates/file' && method === 'DELETE') {
            const name = path.basename(url.searchParams.get('name') || '')
            if (!name) {
              sendJson(res, 400, { ok: false, error: 'name is required' })
              return
            }
            const target = path.join(TEMPLATES_DIR, name)
            if (!fs.existsSync(target)) {
              sendJson(res, 404, { ok: false, error: 'file not found' })
              return
            }
            fs.unlinkSync(target)
            sendJson(res, 200, { ok: true })
            return
          }

          sendJson(res, 404, { ok: false, error: 'not found' })
        } catch (error) {
          try {
            sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
          } catch {
            res.destroy()
          }
        }
      },
    }
    webCtx.effect(() => webCtx.webServer.register(route), 'pm-paperwork: control center routes')
  })
}
