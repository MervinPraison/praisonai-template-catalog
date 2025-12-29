#!/usr/bin/env node

/**
 * Sync Sources Script
 * 
 * Syncs template sources from GitHub repositories to local cache.
 * Supports shallow cloning for efficiency.
 */

import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

// Load config
function loadConfig(configPath = null) {
  const defaultConfigPath = path.join(ROOT_DIR, 'catalog.config.json')
  const finalPath = configPath || defaultConfigPath
  
  if (fs.existsSync(finalPath)) {
    return JSON.parse(fs.readFileSync(finalPath, 'utf-8'))
  }
  
  return {
    sources: [],
    cache: { dir: '.cache', ttl: 3600 }
  }
}

// Sync a GitHub source
function syncGitHubSource(source, cacheDir) {
  const repoUrl = `https://github.com/${source.repo}.git`
  const branch = source.branch || 'main'
  const targetDir = path.join(cacheDir, source.name)
  
  console.log(`Syncing ${source.name} from ${repoUrl}...`)
  
  try {
    if (fs.existsSync(targetDir)) {
      // Update existing clone
      console.log(`  Updating existing clone...`)
      execSync(`git -C "${targetDir}" fetch origin ${branch} --depth=1`, { stdio: 'pipe' })
      execSync(`git -C "${targetDir}" reset --hard origin/${branch}`, { stdio: 'pipe' })
    } else {
      // Fresh shallow clone
      console.log(`  Cloning (shallow)...`)
      fs.mkdirSync(targetDir, { recursive: true })
      execSync(`git clone --depth=1 --branch ${branch} "${repoUrl}" "${targetDir}"`, { stdio: 'pipe' })
    }
    
    console.log(`  ✓ Synced successfully`)
    return true
  } catch (err) {
    console.error(`  ✗ Failed to sync: ${err.message}`)
    return false
  }
}

// Sync a local source (just verify it exists)
function syncLocalSource(source) {
  const sourcePath = path.resolve(source.path)
  
  console.log(`Checking local source ${source.name} at ${sourcePath}...`)
  
  if (fs.existsSync(sourcePath)) {
    console.log(`  ✓ Source exists`)
    return true
  } else {
    console.error(`  ✗ Source not found`)
    return false
  }
}

// Main sync function
async function sync(options = {}) {
  const config = loadConfig(options.config)
  const cacheDir = path.join(ROOT_DIR, options.cacheDir || config.cache?.dir || '.cache')
  
  console.log('PraisonAI Template Catalog - Source Sync')
  console.log(`Cache directory: ${cacheDir}\n`)
  
  // Ensure cache directory exists
  fs.mkdirSync(cacheDir, { recursive: true })
  
  let successCount = 0
  let failCount = 0
  
  // Filter sources if specific source requested
  let sources = config.sources
  if (options.source) {
    sources = sources.filter(s => s.name === options.source)
    if (sources.length === 0) {
      console.error(`Source not found: ${options.source}`)
      process.exit(1)
    }
  }
  
  for (const source of sources) {
    let success = false
    
    if (source.type === 'github') {
      success = syncGitHubSource(source, cacheDir)
    } else if (source.type === 'local') {
      success = syncLocalSource(source)
    } else {
      console.warn(`Unknown source type: ${source.type}`)
    }
    
    if (success) {
      successCount++
    } else {
      failCount++
    }
  }
  
  console.log(`\nSync complete: ${successCount} succeeded, ${failCount} failed`)
  
  return { successCount, failCount }
}

// CLI handling
const args = process.argv.slice(2)
const options = {}

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--config' && args[i + 1]) {
    options.config = args[i + 1]
    i++
  } else if (args[i] === '--source' && args[i + 1]) {
    options.source = args[i + 1]
    i++
  } else if (args[i] === '--cache-dir' && args[i + 1]) {
    options.cacheDir = args[i + 1]
    i++
  } else if (args[i] === '--help') {
    console.log(`
PraisonAI Template Catalog - Source Sync

Usage: node sync-sources.js [options]

Options:
  --config <path>     Path to catalog config file
  --source <name>     Sync only a specific source
  --cache-dir <dir>   Override cache directory
  --help              Show this help message

Examples:
  node sync-sources.js
  node sync-sources.js --source agent-recipes
  node sync-sources.js --config ./my-config.json
  node sync-sources.js --cache-dir ./my-cache
`)
    process.exit(0)
  }
}

sync(options).catch(err => {
  console.error('Sync failed:', err)
  process.exit(1)
})
