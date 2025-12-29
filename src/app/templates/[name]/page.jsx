'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Header from '../../../components/Header'
import CLICommand from '../../../components/CLICommand'
import CopyButton from '../../../components/CopyButton'
import { 
  Package, Tag, Terminal, FileCode, CheckCircle, XCircle, 
  ExternalLink, ArrowLeft, Github, Book, Wrench, Key, Box
} from 'lucide-react'

export default function TemplateDetail() {
  const params = useParams()
  const [template, setTemplate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/data/templates.json')
      .then(res => res.json())
      .then(data => {
        const found = data.templates?.find(t => t.name === params.name)
        if (found) {
          setTemplate(found)
        } else {
          setError('Template not found')
        }
        setLoading(false)
      })
      .catch(err => {
        setError('Failed to load template')
        setLoading(false)
      })
  }, [params.name])

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        </div>
      </div>
    )
  }

  if (error || !template) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <p className="text-red-500 mb-4">{error || 'Template not found'}</p>
          <a href="/" className="text-primary-600 hover:underline flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to catalog
          </a>
        </div>
      </div>
    )
  }

  const { name, version, description, author, license, tags, requires, config, cli, category, difficulty, github_url } = template

  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    intermediate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    advanced: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <a href="/" className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to catalog
        </a>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 rounded-xl flex items-center justify-center">
                  <Package className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{name}</h1>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm text-gray-500 dark:text-gray-400">v{version}</span>
                    {author && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">by {author}</span>
                    )}
                    {license && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">{license}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {difficulty && (
                  <span className={`text-sm px-3 py-1 rounded-full ${difficultyColors[difficulty] || difficultyColors.intermediate}`}>
                    {difficulty}
                  </span>
                )}
                {category && (
                  <span className="text-sm px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    {category}
                  </span>
                )}
              </div>
            </div>

            <p className="text-gray-600 dark:text-gray-300 mb-4 whitespace-pre-line">{description}</p>

            {tags && tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 text-sm px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <section>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Terminal className="w-5 h-5" />
                Quick Start
              </h2>
              <div className="space-y-3">
                <CLICommand 
                  command={`praisonai templates run ${name}`}
                  description="Run this template"
                />
                <CLICommand 
                  command={`praisonai templates info ${name}`}
                  description="View template details"
                />
                <CLICommand 
                  command={`praisonai templates init my-project --template ${name}`}
                  description="Initialize a new project"
                />
              </div>
            </section>

            {requires && (
              <section>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Wrench className="w-5 h-5" />
                  Requirements
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {requires.tools && requires.tools.length > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Terminal className="w-4 h-4" />
                        Tools
                      </h3>
                      <ul className="space-y-1">
                        {requires.tools.map((tool) => (
                          <li key={tool} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            {tool}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {requires.packages && requires.packages.length > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Box className="w-4 h-4" />
                        Packages
                      </h3>
                      <ul className="space-y-1">
                        {requires.packages.map((pkg) => (
                          <li key={pkg} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            {pkg}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {requires.env && requires.env.length > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Key className="w-4 h-4" />
                        Environment Variables
                      </h3>
                      <ul className="space-y-1">
                        {requires.env.map((env) => (
                          <li key={env} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-yellow-500" />
                            {env}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {requires.external && requires.external.length > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <FileCode className="w-4 h-4" />
                        External Dependencies
                      </h3>
                      <ul className="space-y-2">
                        {requires.external.map((ext) => (
                          <li key={ext.name} className="text-sm">
                            <span className="text-gray-600 dark:text-gray-400">{ext.name}</span>
                            {ext.install_hint && (
                              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                {ext.install_hint}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {config && Object.keys(config).length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <FileCode className="w-5 h-5" />
                  Configuration Options
                </h2>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 dark:bg-gray-800">
                      <tr>
                        <th className="text-left px-4 py-2 text-gray-700 dark:text-gray-300">Option</th>
                        <th className="text-left px-4 py-2 text-gray-700 dark:text-gray-300">Type</th>
                        <th className="text-left px-4 py-2 text-gray-700 dark:text-gray-300">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {Object.entries(config).map(([key, value]) => (
                        <tr key={key}>
                          <td className="px-4 py-2 font-mono text-primary-600 dark:text-primary-400">{key}</td>
                          <td className="px-4 py-2 text-gray-500 dark:text-gray-400">{value.type || 'string'}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-300">{value.description || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {cli?.examples && cli.examples.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Book className="w-5 h-5" />
                  Examples
                </h2>
                <div className="space-y-3">
                  {cli.examples.map((example, idx) => (
                    <CLICommand key={idx} command={example} />
                  ))}
                </div>
              </section>
            )}

            <section className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-wrap gap-4">
                {github_url && (
                  <a
                    href={github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    View on GitHub
                  </a>
                )}
                <a
                  href="https://docs.praison.ai/templates"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <Book className="w-4 h-4" />
                  Documentation
                </a>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
