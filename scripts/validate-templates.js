#!/usr/bin/env node

/**
 * Template Validation Script
 * 
 * Validates TEMPLATE.yaml files against the schema and checks for:
 * - Required fields
 * - Valid field types
 * - Link validity
 * - Consistency
 */

import fs from 'fs'
import path from 'path'
import yaml from 'js-yaml'
import Ajv from 'ajv'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

// Template schema
const templateSchema = {
  type: 'object',
  required: ['name', 'version', 'description'],
  properties: {
    name: { type: 'string', minLength: 1, pattern: '^[a-z0-9-]+$' },
    version: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+$' },
    description: { type: 'string', minLength: 10 },
    author: { type: 'string' },
    license: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
    difficulty: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'] },
    requires: {
      type: 'object',
      properties: {
        tools: { type: 'array', items: { type: 'string' } },
        packages: { type: 'array', items: { type: 'string' } },
        env: { type: 'array', items: { type: 'string' } },
        external: {
          type: 'array',
          items: {
            type: 'object',
            required: ['name'],
            properties: {
              name: { type: 'string' },
              check: { type: 'string' },
              install_hint: { type: 'string' }
            }
          }
        },
        tools_sources: { type: 'array', items: { type: 'string' } }
      }
    },
    workflow: { type: 'string' },
    agents: { type: 'string' },
    config: { type: 'object' },
    defaults: { type: 'object' },
    cli: {
      type: 'object',
      properties: {
        command: { type: 'string' },
        args: { type: 'array' },
        examples: { type: 'array', items: { type: 'string' } }
      }
    },
    outputs: { type: 'array' }
  },
  additionalProperties: true
}

// Initialize AJV validator
const ajv = new Ajv({ allErrors: true, verbose: true })
const validate = ajv.compile(templateSchema)

// Validation result
class ValidationResult {
  constructor(templateName) {
    this.templateName = templateName
    this.errors = []
    this.warnings = []
  }

  addError(message, field = null) {
    this.errors.push({ message, field })
  }

  addWarning(message, field = null) {
    this.warnings.push({ message, field })
  }

  get isValid() {
    return this.errors.length === 0
  }
}

// Validate a single template
function validateTemplate(templateDir, strict = false) {
  const templateName = path.basename(templateDir)
  const result = new ValidationResult(templateName)
  
  const templateYaml = path.join(templateDir, 'TEMPLATE.yaml')
  
  // Check TEMPLATE.yaml exists
  if (!fs.existsSync(templateYaml)) {
    result.addError('TEMPLATE.yaml not found')
    return result
  }
  
  // Parse YAML
  let data
  try {
    const content = fs.readFileSync(templateYaml, 'utf-8')
    data = yaml.load(content)
  } catch (err) {
    result.addError(`Invalid YAML: ${err.message}`)
    return result
  }
  
  // Schema validation
  const valid = validate(data)
  if (!valid) {
    for (const err of validate.errors) {
      result.addError(`${err.instancePath || 'root'}: ${err.message}`, err.instancePath)
    }
  }
  
  // Additional checks
  
  // Check workflow file exists
  const workflowFile = data.workflow || 'workflow.yaml'
  if (typeof workflowFile === 'string') {
    const workflowPath = path.join(templateDir, workflowFile)
    if (!fs.existsSync(workflowPath)) {
      if (strict) {
        result.addError(`Workflow file not found: ${workflowFile}`)
      } else {
        result.addWarning(`Workflow file not found: ${workflowFile}`)
      }
    }
  }
  
  // Check agents file exists
  const agentsFile = data.agents || 'agents.yaml'
  if (typeof agentsFile === 'string') {
    const agentsPath = path.join(templateDir, agentsFile)
    if (!fs.existsSync(agentsPath)) {
      if (strict) {
        result.addError(`Agents file not found: ${agentsFile}`)
      } else {
        result.addWarning(`Agents file not found: ${agentsFile}`)
      }
    }
  }
  
  // Check README exists
  const readmePath = path.join(templateDir, 'README.md')
  if (!fs.existsSync(readmePath)) {
    result.addWarning('README.md not found')
  }
  
  // Check name matches directory
  if (data.name && data.name !== templateName) {
    result.addWarning(`Template name '${data.name}' does not match directory name '${templateName}'`)
  }
  
  // Check tags are lowercase
  if (data.tags) {
    for (const tag of data.tags) {
      if (tag !== tag.toLowerCase()) {
        result.addWarning(`Tag '${tag}' should be lowercase`)
      }
    }
  }
  
  // Check for empty required arrays
  if (data.requires?.tools?.length === 0) {
    result.addWarning('requires.tools is empty')
  }
  
  // Check CLI examples reference the template name
  if (data.cli?.examples) {
    for (const example of data.cli.examples) {
      if (!example.includes(data.name || templateName)) {
        result.addWarning(`CLI example may not reference this template: ${example}`)
      }
    }
  }
  
  return result
}

// Validate all templates in a directory
function validateTemplatesDir(dir, strict = false) {
  const results = []
  
  if (!fs.existsSync(dir)) {
    console.error(`Directory not found: ${dir}`)
    return results
  }
  
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (entry.name.startsWith('.')) continue
    
    const templateDir = path.join(dir, entry.name)
    const templateYaml = path.join(templateDir, 'TEMPLATE.yaml')
    
    if (fs.existsSync(templateYaml)) {
      const result = validateTemplate(templateDir, strict)
      results.push(result)
    }
  }
  
  return results
}

// Format results for output
function formatResults(results, format = 'text') {
  if (format === 'json') {
    return JSON.stringify(results.map(r => ({
      name: r.templateName,
      valid: r.isValid,
      errors: r.errors,
      warnings: r.warnings
    })), null, 2)
  }
  
  let output = ''
  let totalErrors = 0
  let totalWarnings = 0
  
  for (const result of results) {
    const status = result.isValid ? '✓' : '✗'
    const statusColor = result.isValid ? '\x1b[32m' : '\x1b[31m'
    
    output += `${statusColor}${status}\x1b[0m ${result.templateName}\n`
    
    for (const err of result.errors) {
      output += `  \x1b[31m✗ ERROR:\x1b[0m ${err.message}\n`
      totalErrors++
    }
    
    for (const warn of result.warnings) {
      output += `  \x1b[33m⚠ WARNING:\x1b[0m ${warn.message}\n`
      totalWarnings++
    }
  }
  
  output += `\n${results.length} templates checked, ${totalErrors} errors, ${totalWarnings} warnings\n`
  
  return output
}

// Main function
async function main() {
  const args = process.argv.slice(2)
  let sourceDir = null
  let strict = false
  let format = 'text'
  
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--source' && args[i + 1]) {
      sourceDir = args[i + 1]
      i++
    } else if (args[i] === '--strict') {
      strict = true
    } else if (args[i] === '--json') {
      format = 'json'
    } else if (args[i] === '--help') {
      console.log(`
PraisonAI Template Validator

Usage: node validate-templates.js [options]

Options:
  --source <dir>   Directory containing templates to validate
  --strict         Treat warnings as errors
  --json           Output results as JSON
  --help           Show this help message

Examples:
  node validate-templates.js --source ../Agent-Recipes/agent_recipes/templates
  node validate-templates.js --source ./templates --strict
  node validate-templates.js --source ./templates --json
`)
      process.exit(0)
    }
  }
  
  // Default to local Agent-Recipes
  if (!sourceDir) {
    sourceDir = path.resolve(ROOT_DIR, '..', 'Agent-Recipes', 'agent_recipes', 'templates')
  }
  
  console.log(`Validating templates in: ${sourceDir}\n`)
  
  const results = validateTemplatesDir(sourceDir, strict)
  
  if (results.length === 0) {
    console.log('No templates found to validate.')
    process.exit(1)
  }
  
  console.log(formatResults(results, format))
  
  // Exit with error if any templates are invalid
  const hasErrors = results.some(r => !r.isValid)
  process.exit(hasErrors ? 1 : 0)
}

main().catch(err => {
  console.error('Validation failed:', err)
  process.exit(1)
})
