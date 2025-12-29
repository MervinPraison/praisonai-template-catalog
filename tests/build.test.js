import { test, describe } from 'node:test'
import assert from 'node:assert'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { execSync } from 'child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

describe('Catalog Build', () => {
  test('build-catalog.js generates templates.json', () => {
    const outputDir = path.join(ROOT_DIR, 'public', 'data')
    const templatesJson = path.join(outputDir, 'templates.json')
    
    // Run build
    execSync('node scripts/build-catalog.js', { cwd: ROOT_DIR, stdio: 'pipe' })
    
    // Check output exists
    assert.ok(fs.existsSync(templatesJson), 'templates.json should exist')
    
    // Parse and validate structure
    const data = JSON.parse(fs.readFileSync(templatesJson, 'utf-8'))
    assert.ok(data.version, 'Should have version')
    assert.ok(data.generated_at, 'Should have generated_at')
    assert.ok(Array.isArray(data.templates), 'Should have templates array')
  })

  test('build-catalog.js generates rss.xml', () => {
    const rssPath = path.join(ROOT_DIR, 'public', 'data', 'rss.xml')
    
    assert.ok(fs.existsSync(rssPath), 'rss.xml should exist')
    
    const content = fs.readFileSync(rssPath, 'utf-8')
    assert.ok(content.includes('<?xml'), 'Should be valid XML')
    assert.ok(content.includes('<rss'), 'Should be RSS format')
  })

  test('templates have required fields', () => {
    const templatesJson = path.join(ROOT_DIR, 'public', 'data', 'templates.json')
    const data = JSON.parse(fs.readFileSync(templatesJson, 'utf-8'))
    
    for (const template of data.templates) {
      assert.ok(template.name, `Template should have name`)
      assert.ok(template.version, `${template.name} should have version`)
      assert.ok(template.description, `${template.name} should have description`)
    }
  })
})

describe('Template Validation', () => {
  test('validate-templates.js runs without error on valid templates', () => {
    const agentRecipesPath = path.join(ROOT_DIR, '..', 'Agent-Recipes', 'agent_recipes', 'templates')
    
    if (!fs.existsSync(agentRecipesPath)) {
      console.log('Skipping: Agent-Recipes not found locally')
      return
    }
    
    // Should not throw
    const result = execSync(`node scripts/validate-templates.js --source "${agentRecipesPath}"`, {
      cwd: ROOT_DIR,
      encoding: 'utf-8'
    })
    
    assert.ok(result.includes('templates checked'), 'Should report validation results')
  })
})

describe('Config', () => {
  test('catalog.config.json is valid JSON', () => {
    const configPath = path.join(ROOT_DIR, 'catalog.config.json')
    assert.ok(fs.existsSync(configPath), 'Config file should exist')
    
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'))
    assert.ok(config.version, 'Should have version')
    assert.ok(Array.isArray(config.sources), 'Should have sources array')
  })

  test('schema.json is valid JSON Schema', () => {
    const schemaPath = path.join(ROOT_DIR, 'scripts', 'schema.json')
    assert.ok(fs.existsSync(schemaPath), 'Schema file should exist')
    
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'))
    assert.ok(schema.$schema, 'Should have $schema')
    assert.ok(schema.properties, 'Should have properties')
  })
})
