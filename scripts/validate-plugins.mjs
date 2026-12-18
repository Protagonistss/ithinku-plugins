#!/usr/bin/env node
/**
 * 校验插件仓库内部是否一致。零依赖，需要 Node 18 及以上。
 *
 *   node scripts/validate-plugins.mjs
 *
 * 以各插件的 .claude-plugin/plugin.json 为准，检查：
 *   1. plugins/ 下只能放插件，且和 marketplace.json 的登记一一对应；独立技能放仓库根目录的 skills/
 *   2. plugin.json 的必填字段，name 与目录名一致
 *   3. marketplace.json 条目的 description、version、license、homepage、keywords 与 plugin.json 相同，只写在一侧也不行
 *   4. 每个插件的 description 原样出现在 README.md 和 plugins/README.md 里
 *   5. 技能、代理、命令的 frontmatter 完整；skills: 只引用本插件的技能；技能名全仓唯一
 *   6. 文档里的相对链接、`/插件名:命令名`、`@代理名` 都指向存在的文件或代理
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MIRRORED_FIELDS = ['description', 'version', 'license', 'homepage', 'keywords']
const MAX_DESCRIPTION = 1024

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const fail = (file, message) => errors.push(`${file}: ${message}`)

const rel = (absolute) => relative(root, absolute).split(sep).join('/')
const isFile = (absolute) => existsSync(absolute) && statSync(absolute).isFile()
const isDir = (absolute) => existsSync(absolute) && statSync(absolute).isDirectory()
const subdirs = (absolute) =>
  isDir(absolute) ? readdirSync(absolute).filter((name) => isDir(join(absolute, name))).sort() : []
const markdownFiles = (absolute) =>
  isDir(absolute) ? readdirSync(absolute).filter((name) => name.endsWith('.md')).sort() : []

function loadJson(absolute, fallback) {
  try {
    return JSON.parse(readFileSync(absolute, 'utf8'))
  } catch (error) {
    fail(rel(absolute), `不是合法的 JSON：${error.message}`)
    return fallback
  }
}

/** 只支持本仓库用到的写法：单行标量、`>` 和 `|` 块标量、`- ` 列表。其他写法直接报错，不猜。 */
function frontmatter(raw, file) {
  const text = raw.replace(/\r\n/g, '\n') // 工作区里的文件可能是 CRLF
  if (text.charCodeAt(0) === 0xfeff) fail(file, '文件开头有 BOM')
  const match = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  if (!match) {
    fail(file, '缺少 frontmatter，文件要以 --- 开头')
    return {}
  }

  const data = {}
  const lines = match[1].split('\n')
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const field = line.match(/^([A-Za-z][\w-]*):(?:\s+(.*))?$/)
    if (!field) {
      fail(file, `frontmatter 里这一行无法解析：${line}`)
      continue
    }
    const [, key, value = ''] = field
    if (value && !['>', '>-', '|', '|-'].includes(value)) {
      data[key] = value.replace(/^(['"])(.*)\1$/, '$2')
      continue
    }

    const block = []
    while (i + 1 < lines.length && /^\s+/.test(lines[i + 1])) {
      i += 1
      block.push(lines[i].trim())
    }
    if (block.length === 0) {
      fail(file, `frontmatter 的 ${key} 没有内容`)
    } else if (value === '') {
      if (block.every((item) => /^- /.test(item))) data[key] = block.map((item) => item.slice(2))
      else fail(file, `frontmatter 的 ${key} 用了不支持的写法，列表请写成「- 名称」`)
    } else {
      data[key] = value.startsWith('>') ? block.join(' ') : block.join('\n')
    }
  }
  return data
}

function checkDescription(value, file) {
  if (typeof value !== 'string' || !value.trim()) fail(file, '缺少 description')
  else if (value.length > MAX_DESCRIPTION) fail(file, `description 超过 ${MAX_DESCRIPTION} 个字符`)
}

// ---------- 1. marketplace.json 与插件目录 ----------

const marketplaceFile = join(root, '.claude-plugin', 'marketplace.json')
let marketplace = { plugins: [] }
if (!isFile(marketplaceFile)) fail(rel(marketplaceFile), '文件不存在')
else marketplace = loadJson(marketplaceFile, marketplace)
if (!Array.isArray(marketplace.plugins)) {
  fail(rel(marketplaceFile), 'plugins 必须是数组')
  marketplace.plugins = []
}

const entries = new Map()
for (const entry of marketplace.plugins) {
  if (entries.has(entry.name)) fail(rel(marketplaceFile), `插件 ${entry.name} 重复登记`)
  else entries.set(entry.name, entry)
}

const plugins = []
for (const name of subdirs(join(root, 'plugins'))) {
  const dir = join(root, 'plugins', name)
  const file = join(dir, '.claude-plugin', 'plugin.json')
  if (!isFile(file)) {
    fail(rel(dir), '不是插件：缺少 .claude-plugin/plugin.json。独立技能放到仓库根目录的 skills/ 下')
    continue
  }
  plugins.push({ name, dir, file, manifest: loadJson(file, null), entry: entries.get(name) ?? null })
}
for (const name of entries.keys()) {
  if (!plugins.some((plugin) => plugin.name === name)) {
    fail(rel(marketplaceFile), `登记了 ${name}，但 plugins/${name} 里没有 .claude-plugin/plugin.json`)
  }
}

// ---------- 2. plugin.json ----------

for (const { name, file, manifest } of plugins) {
  if (!manifest) continue
  if (manifest.name !== name) {
    fail(rel(file), `"name"（${JSON.stringify(manifest.name)}）必须和目录名一致：${name}`)
  }
  if (typeof manifest.name !== 'string' || !NAME_PATTERN.test(manifest.name)) {
    fail(rel(file), 'name 只能用小写字母、数字和连字符')
  }
  checkDescription(manifest.description, rel(file))
  if (typeof manifest.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(manifest.version)) {
    fail(rel(file), `"version" 要写成语义化版本，例如 0.0.1：${JSON.stringify(manifest.version)}`)
  }
}

// ---------- 3. marketplace.json 条目与 plugin.json 一致 ----------

for (const plugin of plugins) {
  const { name, manifest, entry } = plugin
  if (!manifest) continue
  if (!entry) {
    fail(rel(marketplaceFile), `插件 ${name} 没有登记`)
    continue
  }
  if (entry.source !== `./plugins/${name}`) {
    fail(rel(marketplaceFile), `${name} 的 source 应为 ./plugins/${name}，实际是 ${JSON.stringify(entry.source)}`)
  }
  if (typeof entry.category !== 'string' || !entry.category) {
    fail(rel(marketplaceFile), `${name} 缺少 category`)
  }
  for (const field of MIRRORED_FIELDS) {
    const inManifest = manifest[field] !== undefined
    const inEntry = entry[field] !== undefined
    if (inManifest && !inEntry) {
      fail(rel(marketplaceFile), `${name} 缺少 ${field}，plugin.json 里有这个字段`)
    } else if (!inManifest && inEntry) {
      fail(rel(marketplaceFile), `${name} 的 ${field} 只写在 marketplace.json 里，plugin.json 没有`)
    } else if (inManifest && JSON.stringify(entry[field]) !== JSON.stringify(manifest[field])) {
      fail(rel(marketplaceFile), `${name} 的 ${field} 和 plugin.json 不一致`)
    }
  }
}

// ---------- 4. 两个索引 README 里的插件描述 ----------

for (const doc of ['README.md', 'plugins/README.md']) {
  const absolute = join(root, doc)
  if (!isFile(absolute)) {
    fail(doc, '文件不存在')
    continue
  }
  // 忽略空白，换行和 CR 不影响比对
  const text = readFileSync(absolute, 'utf8').replace(/\s+/g, '')
  for (const { name, manifest } of plugins) {
    if (manifest?.description && !text.includes(manifest.description.replace(/\s+/g, ''))) {
      fail(doc, `没有原样写出 ${name} 的 description：${manifest.description}`)
    }
  }
}

// 版本徽章：只在所有插件版本相同时检查
const versions = new Set(plugins.map((plugin) => plugin.manifest?.version).filter(Boolean))
const badge = isFile(join(root, 'README.md'))
  ? readFileSync(join(root, 'README.md'), 'utf8').match(/Version-(\d+\.\d+\.\d+)/)
  : null
if (badge && versions.size === 1 && !versions.has(badge[1])) {
  fail('README.md', `版本徽章写的是 ${badge[1]}，插件版本是 ${[...versions][0]}`)
}

// ---------- 5. 技能、代理、命令 ----------

const skillOwners = new Map() // 技能名 -> 文件
const agentIndex = new Map() // 小写代理名 -> 实际代理名

/** hooks.json 里实际配置的钩子命令数：事件 -> 匹配器 -> hooks 数组 */
function countHooks(config) {
  if (typeof config?.hooks !== 'object' || config.hooks === null) return 0
  return Object.values(config.hooks)
    .flat()
    .reduce((sum, matcher) => sum + (Array.isArray(matcher?.hooks) ? matcher.hooks.length : 0), 0)
}

function checkSkillRefs(list, plugin, file) {
  if (list === undefined) return
  if (!Array.isArray(list)) {
    fail(file, 'skills 必须写成列表')
    return
  }
  for (const name of list) {
    if (!plugin.skills.has(name)) fail(file, `skills 引用了本插件里不存在的技能：${name}`)
  }
}

for (const plugin of plugins) {
  const { dir } = plugin
  plugin.skills = new Map()
  plugin.agents = new Map()
  plugin.commands = new Set()
  plugin.markdown = []

  for (const skill of subdirs(join(dir, 'skills'))) {
    const folder = join(dir, 'skills', skill)
    const file = join(folder, 'SKILL.md')
    if (!isFile(file)) {
      fail(rel(folder), '技能目录里没有 SKILL.md')
      continue
    }
    const meta = frontmatter(readFileSync(file, 'utf8'), rel(file))
    if (meta.name !== skill) fail(rel(file), `"name"（${meta.name}）必须和目录名一致：${skill}`)
    checkDescription(meta.description, rel(file))
    if (typeof meta.name === 'string') {
      if (skillOwners.has(meta.name)) fail(rel(file), `技能名 ${meta.name} 和 ${skillOwners.get(meta.name)} 重复`)
      else skillOwners.set(meta.name, rel(file))
      plugin.skills.set(meta.name, file)
    }
    plugin.markdown.push(file)
  }

  for (const agent of markdownFiles(join(dir, 'agents'))) {
    const file = join(dir, 'agents', agent)
    const base = agent.replace(/\.md$/, '')
    const meta = frontmatter(readFileSync(file, 'utf8'), rel(file))
    if (meta.name !== base) fail(rel(file), `"name"（${meta.name}）必须和文件名一致：${base}`)
    if (typeof meta.name === 'string' && !NAME_PATTERN.test(meta.name)) {
      fail(rel(file), '代理名只能用小写字母、数字和连字符')
    }
    checkDescription(meta.description, rel(file))
    checkSkillRefs(meta.skills, plugin, rel(file))
    if (typeof meta.name === 'string') {
      plugin.agents.set(meta.name, file)
      agentIndex.set(meta.name.toLowerCase(), meta.name)
    }
    plugin.markdown.push(file)
  }

  for (const command of markdownFiles(join(dir, 'commands'))) {
    const file = join(dir, 'commands', command)
    const meta = frontmatter(readFileSync(file, 'utf8'), rel(file))
    checkDescription(meta.description, rel(file))
    checkSkillRefs(meta.skills, plugin, rel(file))
    plugin.commands.add(command.replace(/\.md$/, ''))
    plugin.markdown.push(file)
  }

  const hooksFile = join(dir, 'hooks', 'hooks.json')
  if (isFile(hooksFile)) {
    const hooks = loadJson(hooksFile, null)
    if (hooks && countHooks(hooks) === 0) fail(rel(hooksFile), 'hooks 是空的。用不到钩子就删掉这个文件')
  }
}

// 仓库根目录 skills/ 下的独立技能：不随插件发布，用户复制到 .claude/skills/ 下使用
const standaloneSkills = []
for (const skill of subdirs(join(root, 'skills'))) {
  const file = join(root, 'skills', skill, 'SKILL.md')
  if (!isFile(file)) {
    fail(rel(join(root, 'skills', skill)), '技能目录里没有 SKILL.md')
    continue
  }
  const meta = frontmatter(readFileSync(file, 'utf8'), rel(file))
  if (meta.name !== skill) fail(rel(file), `"name"（${meta.name}）必须和目录名一致：${skill}`)
  checkDescription(meta.description, rel(file))
  if (typeof meta.name === 'string') {
    if (skillOwners.has(meta.name)) fail(rel(file), `技能名 ${meta.name} 和 ${skillOwners.get(meta.name)} 重复`)
    else skillOwners.set(meta.name, rel(file))
  }
  standaloneSkills.push(file)
}

// ---------- 6. 文档里的链接和引用 ----------

const entryHint = (plugin) => {
  if (plugin.agents.size) {
    return `${plugin.name} 的代理：${[...plugin.agents.keys()].map((name) => `@${name}`).join('、')}`
  }
  if (plugin.commands.size) {
    return `${plugin.name} 没有代理，用命令触发：${[...plugin.commands].map((name) => `/${plugin.name}:${name}`).join('、')}`
  }
  return `${plugin.name} 没有命令和代理，靠技能自动触发`
}

const docs = [
  join(root, 'README.md'),
  join(root, 'plugins', 'README.md'),
  ...plugins.flatMap((plugin) => [join(plugin.dir, 'README.md'), ...plugin.markdown]),
  ...standaloneSkills,
]
for (const doc of docs) {
  if (!isFile(doc)) {
    if (doc.endsWith('README.md')) fail(rel(doc), '文件不存在')
    continue
  }
  const text = readFileSync(doc, 'utf8')

  for (const [, target] of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z][\w+.-]*:|#|\/)/i.test(target)) continue // 绝对地址、页内锚点、站点根路径
    const path = target.split('#')[0]
    let decoded = path
    try {
      decoded = decodeURIComponent(path)
    } catch {
      // 编码有问题时按原样检查，下面会报不存在
    }
    if (decoded && !existsSync(resolve(dirname(doc), decoded))) {
      fail(rel(doc), `链接指向不存在的文件：${target}`)
    }
  }

  for (const [, pluginName, command] of text.matchAll(/\/([a-z0-9]+(?:-[a-z0-9]+)*):([a-z0-9]+(?:-[a-z0-9]+)*)/g)) {
    const plugin = plugins.find((item) => item.name === pluginName)
    if (plugin && !plugin.commands.has(command)) {
      fail(rel(doc), `${pluginName} 里没有命令 ${command}，应为 plugins/${pluginName}/commands/${command}.md`)
    }
  }

  for (const [, name] of text.matchAll(/@([A-Za-z][\w-]*)/g)) {
    if (plugins.some((plugin) => plugin.agents.has(name))) continue
    const actual = agentIndex.get(name.toLowerCase())
    if (actual) {
      fail(rel(doc), `@${name} 的大小写不对，代理名是 @${actual}`)
      continue
    }
    const plugin = plugins.find((item) => item.name === name)
    if (plugin) fail(rel(doc), `@${name} 不是代理。${entryHint(plugin)}`)
  }
}

// ---------- 结果 ----------

const count = (field) => plugins.reduce((sum, plugin) => sum + plugin[field].size, 0)
if (errors.length > 0) {
  console.error(`校验失败，${errors.length} 个问题：`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}
console.log(
  `校验通过：${plugins.length} 个插件，${count('skills') + standaloneSkills.length} 个技能（其中 ${standaloneSkills.length} 个独立技能），${count('agents')} 个代理，${count('commands')} 个命令`,
)
