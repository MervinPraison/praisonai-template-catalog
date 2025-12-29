# PraisonAI Template Catalog

Browse, search, and discover AI agent templates for PraisonAI.

**Live Site:** https://mervinpraison.github.io/praisonai-template-catalog

## Features

- 📦 Browse all available templates with rich cards
- 🔍 Full-text search + tag/category filters
- 📋 Template detail pages with metadata, requirements, CLI commands
- 🌙 Dark mode support
- ⚖️ Compare templates side-by-side
- 📡 RSS feed for new templates
- ✅ Template validation tooling

## CLI Commands

| Command | Description |
|---------|-------------|
| `praisonai templates browse` | Open catalog in browser |
| `praisonai templates browse --print` | Print catalog URL |
| `praisonai templates validate` | Validate templates |
| `praisonai templates catalog build` | Build catalog locally |
| `praisonai templates catalog sync` | Sync template sources |

## Development

```bash
# Install dependencies
npm install

# Generate catalog data
npm run generate

# Start dev server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Validate templates
npm run validate
```

## Scripts

| Script | Description |
|--------|-------------|
| `scripts/build-catalog.js` | Parse TEMPLATE.yaml files and generate templates.json |
| `scripts/validate-templates.js` | Validate template schema and structure |
| `scripts/sync-sources.js` | Sync template sources from GitHub |
| `scripts/schema.json` | JSON Schema for TEMPLATE.yaml validation |

## Configuration

Edit `catalog.config.json` to configure sources:

```json
{
  "sources": [
    {
      "name": "agent-recipes",
      "type": "github",
      "repo": "MervinPraison/Agent-Recipes",
      "branch": "main",
      "path": "agent_recipes/templates"
    }
  ]
}
```

## Documentation

- [CLI Reference](https://docs.praison.ai/docs/cli/template-catalog)
- [Python API](https://docs.praison.ai/docs/cli/template-catalog-code)
- [TypeScript API](https://docs.praison.ai/docs/js/template-catalog)

## License

Apache-2.0
