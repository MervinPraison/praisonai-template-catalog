'use client'

import { useState, useEffect, useMemo } from 'react'
import Fuse from 'fuse.js'
import Header from '../components/Header'
import TemplateCard from '../components/TemplateCard'
import SearchFilter from '../components/SearchFilter'
import { Package, Rss } from 'lucide-react'

export default function Home() {
  const [templates, setTemplates] = useState([])
  const [filteredTemplates, setFilteredTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({ tags: [], category: '', difficulty: '' })

  useEffect(() => {
    fetch('/data/templates.json')
      .then(res => res.json())
      .then(data => {
        setTemplates(data.templates || [])
        setFilteredTemplates(data.templates || [])
        setLoading(false)
      })
      .catch(err => {
        setError('Failed to load templates')
        setLoading(false)
      })
  }, [])

  const fuse = useMemo(() => {
    return new Fuse(templates, {
      keys: ['name', 'description', 'tags', 'category'],
      threshold: 0.3,
      includeScore: true,
    })
  }, [templates])

  const allTags = useMemo(() => {
    const tags = new Set()
    templates.forEach(t => t.tags?.forEach(tag => tags.add(tag)))
    return Array.from(tags).sort()
  }, [templates])

  const allCategories = useMemo(() => {
    const cats = new Set()
    templates.forEach(t => t.category && cats.add(t.category))
    return Array.from(cats).sort()
  }, [templates])

  useEffect(() => {
    let result = templates

    if (searchQuery) {
      const searchResults = fuse.search(searchQuery)
      result = searchResults.map(r => r.item)
    }

    if (filters.tags.length > 0) {
      result = result.filter(t => 
        filters.tags.every(tag => t.tags?.includes(tag))
      )
    }

    if (filters.category) {
      result = result.filter(t => t.category === filters.category)
    }

    if (filters.difficulty) {
      result = result.filter(t => t.difficulty === filters.difficulty)
    }

    setFilteredTemplates(result)
  }, [searchQuery, filters, templates, fuse])

  const handleSearch = (query) => {
    setSearchQuery(query)
  }

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            PraisonAI Template Catalog
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Browse, search, and discover AI agent templates. Find the perfect starting point for your next project.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <a
              href="/data/rss.xml"
              className="inline-flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              <Rss className="w-4 h-4" />
              RSS Feed
            </a>
          </div>
        </div>

        <div className="mb-8">
          <SearchFilter
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            tags={allTags}
            categories={allCategories}
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500">{error}</p>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No templates found matching your criteria.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Showing {filteredTemplates.length} of {templates.length} templates
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => (
                <TemplateCard key={template.name} template={template} />
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-gray-200 dark:border-gray-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              © {new Date().getFullYear()} PraisonAI. Open source under Apache 2.0.
            </p>
            <div className="flex items-center gap-6">
              <a href="https://github.com/MervinPraison/Agent-Recipes" className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400">
                GitHub
              </a>
              <a href="https://docs.praison.ai" className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400">
                Documentation
              </a>
              <a href="/data/rss.xml" className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400">
                RSS
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
