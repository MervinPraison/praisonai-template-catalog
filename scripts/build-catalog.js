#!/usr/bin/env node

/**
 * Build Catalog Script
 * 
 * Parses TEMPLATE.yaml files from configured sources and generates:
 * - templates.json (search index)
 * - rss.xml (RSS feed)
 * - Static data for the catalog site
 */

import fs from 'fs'
import path from 'path'
import yaml from 'js-yaml'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

// Load config
function loadConfig() {
  const configPath = path.join(ROOT_DIR, 'catalog.config.json')
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'))
  }
  return {
    sources: [],
    output: { dir: 'public/data', templatesJson: 'templates.json', rssFile: 'rss.xml' },
    site: { title: 'PraisonAI Template Catalog', url: '' }
  }
}

// Parse a single TEMPLATE.yaml file
function parseTemplateYaml(templatePath) {
  try {
    const content = fs.readFileSync(templatePath, 'utf-8')
    const data = yaml.load(content)
    return data
  } catch (err) {
    console.error(`Error parsing ${templatePath}:`, err.message)
    return null
  }
}

// Scan a directory for templates
function scanTemplatesDir(dir, sourceName) {
  const templates = []
  
  if (!fs.existsSync(dir)) {
    console.warn(`Source directory not found: ${dir}`)
    return templates
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true })
  
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    
    const templateDir = path.join(dir, entry.name)
    const templateYaml = path.join(templateDir, 'TEMPLATE.yaml')
    
    if (fs.existsSync(templateYaml)) {
      const data = parseTemplateYaml(templateYaml)
      if (data) {
        // Normalize template data
        const template = {
          name: data.name || entry.name,
          version: data.version || '1.0.0',
          description: data.description || '',
          author: data.author || 'Unknown',
          license: data.license || 'Apache-2.0',
          tags: data.tags || [],
          category: inferCategory(data.tags || []),
          difficulty: data.difficulty || 'intermediate',
          requires: {
            tools: data.requires?.tools || [],
            packages: data.requires?.packages || [],
            env: data.requires?.env || [],
            external: data.requires?.external || [],
            tools_sources: data.requires?.tools_sources || []
          },
          config: data.config || {},
          defaults: data.defaults || {},
          cli: data.cli || {},
          outputs: data.outputs || [],
          workflow: data.workflow || 'workflow.yaml',
          agents: data.agents || 'agents.yaml',
          path: `templates/${entry.name}`,
          source: sourceName,
          github_url: `https://github.com/MervinPraison/Agent-Recipes/tree/main/agent_recipes/templates/${entry.name}`,
          updated_at: getFileModTime(templateYaml)
        }
        templates.push(template)
      }
    }
  }
  
  return templates
}

// Infer category from tags
function inferCategory(tags) {
  const categoryMap = {
    video: ['video', 'editing', 'shorts', 'clips', 'render'],
    audio: ['audio', 'transcript', 'speech', 'whisper', 'tts'],
    data: ['data', 'etl', 'transform', 'csv', 'json', 'xml'],
    automation: ['automation', 'workflow', 'pipeline'],
    ai: ['ai', 'llm', 'agent', 'chat']
  }
  
  for (const [category, keywords] of Object.entries(categoryMap)) {
    if (tags.some(tag => keywords.includes(tag.toLowerCase()))) {
      return category
    }
  }
  return 'general'
}

// Get file modification time
function getFileModTime(filePath) {
  try {
    const stats = fs.statSync(filePath)
    return stats.mtime.toISOString()
  } catch {
    return new Date().toISOString()
  }
}

// Generate RSS feed
function generateRSS(templates, config) {
  const siteUrl = config.site?.url || ''
  const title = config.site?.title || 'PraisonAI Template Catalog'
  
  const items = templates
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 20)
    .map(t => `
    <item>
      <title>${escapeXml(t.name)}</title>
      <link>${siteUrl}/templates/${t.name}/</link>
      <description>${escapeXml(t.description)}</description>
      <pubDate>${new Date(t.updated_at).toUTCString()}</pubDate>
      <guid>${siteUrl}/templates/${t.name}/</guid>
      <category>${escapeXml(t.category)}</category>
    </item>`)
    .join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${siteUrl}</link>
    <description>AI agent templates for PraisonAI</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/data/rss.xml" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`
}

function escapeXml(str) {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

// Main build function
async function build(options = {}) {
  const config = loadConfig()
  const outputDir = path.join(ROOT_DIR, options.out || config.output?.dir || 'public/data')
  
  console.log('Building PraisonAI Template Catalog...')
  console.log(`Output directory: ${outputDir}`)
  
  // Ensure output directory exists
  fs.mkdirSync(outputDir, { recursive: true })
  
  let allTemplates = []
  
  // Process each source
  for (const source of config.sources) {
    let sourceDir
    
    if (source.type === 'local') {
      sourceDir = path.resolve(source.path)
    } else if (source.type === 'github') {
      // For GitHub sources, check cache or local clone
      const cacheDir = path.join(ROOT_DIR, config.cache?.dir || '.cache', source.name)
      if (fs.existsSync(cacheDir)) {
        sourceDir = path.join(cacheDir, source.path || '')
      } else {
        // Try to find local Agent-Recipes repo (multiple possible locations)
        const possiblePaths = [
          path.resolve(ROOT_DIR, 'Agent-Recipes', 'agent_recipes', 'templates'),  // CI checkout
          path.resolve(ROOT_DIR, '..', 'Agent-Recipes', 'agent_recipes', 'templates'),  // Local dev
          path.resolve(process.env.HOME || '', 'Agent-Recipes', 'agent_recipes', 'templates'),  // Home dir
        ]
        
        let found = false
        for (const tryPath of possiblePaths) {
          if (fs.existsSync(tryPath)) {
            sourceDir = tryPath
            console.log(`Using local Agent-Recipes: ${sourceDir}`)
            found = true
            break
          }
        }
        
        if (!found) {
          console.warn(`Source ${source.name} not cached. Run 'npm run sync' first.`)
          continue
        }
      }
    }
    
    if (sourceDir && fs.existsSync(sourceDir)) {
      console.log(`Scanning source: ${source.name} (${sourceDir})`)
      const templates = scanTemplatesDir(sourceDir, source.name)
      allTemplates = allTemplates.concat(templates)
      console.log(`  Found ${templates.length} templates`)
    }
  }
  
  // If no templates found from config, try local Agent-Recipes
  if (allTemplates.length === 0) {
    const possiblePaths = [
      path.resolve(ROOT_DIR, 'Agent-Recipes', 'agent_recipes', 'templates'),  // CI checkout
      path.resolve(ROOT_DIR, '..', 'Agent-Recipes', 'agent_recipes', 'templates'),  // Local dev
      path.resolve(process.env.HOME || '', 'Agent-Recipes', 'agent_recipes', 'templates'),  // Home dir
    ]
    
    for (const tryPath of possiblePaths) {
      if (fs.existsSync(tryPath)) {
        console.log(`Scanning local Agent-Recipes: ${tryPath}`)
        allTemplates = scanTemplatesDir(tryPath, 'agent-recipes')
        console.log(`  Found ${allTemplates.length} templates`)
        break
      }
    }
  }
  
  // Sort templates by name
  allTemplates.sort((a, b) => a.name.localeCompare(b.name))
  
  // Generate templates.json
  const templatesJson = {
    version: '1.0.0',
    generated_at: new Date().toISOString(),
    count: allTemplates.length,
    templates: allTemplates
  }
  
  const templatesJsonPath = path.join(outputDir, config.output?.templatesJson || 'templates.json')
  fs.writeFileSync(templatesJsonPath, JSON.stringify(templatesJson, null, 2))
  console.log(`Generated: ${templatesJsonPath}`)
  
  // Generate RSS feed
  const rssContent = generateRSS(allTemplates, config)
  const rssPath = path.join(outputDir, config.output?.rssFile || 'rss.xml')
  fs.writeFileSync(rssPath, rssContent)
  console.log(`Generated: ${rssPath}`)
  
  console.log(`\nBuild complete! ${allTemplates.length} templates indexed.`)
  
  return { templates: allTemplates, outputDir }
}

// CLI handling
const args = process.argv.slice(2)
const options = {}

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out' && args[i + 1]) {
    options.out = args[i + 1]
    i++
  } else if (args[i] === '--source' && args[i + 1]) {
    options.source = args[i + 1]
    i++
  } else if (args[i] === '--minify') {
    options.minify = true
  } else if (args[i] === '--help') {
    console.log(`
PraisonAI Template Catalog Builder

Usage: node build-catalog.js [options]

Options:
  --out <dir>      Output directory (default: public/data)
  --source <path>  Additional source directory to scan
  --minify         Minify JSON output
  --help           Show this help message

Examples:
  node build-catalog.js
  node build-catalog.js --out dist/data
  node build-catalog.js --source ../my-templates
`)
    process.exit(0)
  }
}

build(options).catch(err => {
  console.error('Build failed:', err)
  process.exit(1)
})
