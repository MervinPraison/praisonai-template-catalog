'use client'

import { useState, useEffect } from 'react'
import Header from '../../components/Header'
import CLICommand from '../../components/CLICommand'
import { Package, Plus, X, ArrowLeft, CheckCircle, XCircle } from 'lucide-react'

export default function ComparePage() {
  const [templates, setTemplates] = useState([])
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/data/templates.json')
      .then(res => res.json())
      .then(data => {
        setTemplates(data.templates || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const addTemplate = (name) => {
    if (selected.length < 4 && !selected.includes(name)) {
      setSelected([...selected, name])
    }
  }

  const removeTemplate = (name) => {
    setSelected(selected.filter(n => n !== name))
  }

  const selectedTemplates = selected.map(name => templates.find(t => t.name === name)).filter(Boolean)
  const availableTemplates = templates.filter(t => !selected.includes(t.name))

  const allTools = [...new Set(selectedTemplates.flatMap(t => t.requires?.tools || []))]
  const allPackages = [...new Set(selectedTemplates.flatMap(t => t.requires?.packages || []))]
  const allEnv = [...new Set(selectedTemplates.flatMap(t => t.requires?.env || []))]

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <a href="/" className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to catalog
        </a>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Compare Templates</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">Select up to 4 templates to compare side by side.</p>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Add template to compare ({selected.length}/4)
              </label>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    addTemplate(e.target.value)
                    e.target.value = ''
                  }
                }}
                disabled={selected.length >= 4}
                className="w-full max-w-md px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select a template...</option>
                {availableTemplates.map(t => (
                  <option key={t.name} value={t.name}>{t.name}</option>
                ))}
              </select>
            </div>

            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {selected.map(name => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-lg"
                  >
                    {name}
                    <button onClick={() => removeTemplate(name)} className="hover:text-primary-900 dark:hover:text-primary-100">
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {selectedTemplates.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-4 px-4 font-medium text-gray-500 dark:text-gray-400 w-48">Property</th>
                      {selectedTemplates.map(t => (
                        <th key={t.name} className="text-left py-4 px-4 min-w-[200px]">
                          <div className="flex items-center gap-2">
                            <Package className="w-5 h-5 text-primary-500" />
                            <span className="font-semibold text-gray-900 dark:text-white">{t.name}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    <tr>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">Version</td>
                      {selectedTemplates.map(t => (
                        <td key={t.name} className="py-3 px-4 text-gray-900 dark:text-white">{t.version}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">Category</td>
                      {selectedTemplates.map(t => (
                        <td key={t.name} className="py-3 px-4 text-gray-900 dark:text-white">{t.category || '-'}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">Difficulty</td>
                      {selectedTemplates.map(t => (
                        <td key={t.name} className="py-3 px-4 text-gray-900 dark:text-white capitalize">{t.difficulty || '-'}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">Author</td>
                      {selectedTemplates.map(t => (
                        <td key={t.name} className="py-3 px-4 text-gray-900 dark:text-white">{t.author || '-'}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">License</td>
                      {selectedTemplates.map(t => (
                        <td key={t.name} className="py-3 px-4 text-gray-900 dark:text-white">{t.license || '-'}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400 align-top">Description</td>
                      {selectedTemplates.map(t => (
                        <td key={t.name} className="py-3 px-4 text-gray-600 dark:text-gray-300 text-sm">{t.description?.slice(0, 150)}...</td>
                      ))}
                    </tr>
                    
                    <tr className="bg-gray-50 dark:bg-gray-800/50">
                      <td colSpan={selectedTemplates.length + 1} className="py-2 px-4 font-medium text-gray-700 dark:text-gray-300">
                        Required Tools
                      </td>
                    </tr>
                    {allTools.map(tool => (
                      <tr key={tool}>
                        <td className="py-2 px-4 text-gray-500 dark:text-gray-400 text-sm">{tool}</td>
                        {selectedTemplates.map(t => (
                          <td key={t.name} className="py-2 px-4">
                            {t.requires?.tools?.includes(tool) ? (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}

                    <tr className="bg-gray-50 dark:bg-gray-800/50">
                      <td colSpan={selectedTemplates.length + 1} className="py-2 px-4 font-medium text-gray-700 dark:text-gray-300">
                        Required Packages
                      </td>
                    </tr>
                    {allPackages.map(pkg => (
                      <tr key={pkg}>
                        <td className="py-2 px-4 text-gray-500 dark:text-gray-400 text-sm">{pkg}</td>
                        {selectedTemplates.map(t => (
                          <td key={t.name} className="py-2 px-4">
                            {t.requires?.packages?.includes(pkg) ? (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}

                    <tr className="bg-gray-50 dark:bg-gray-800/50">
                      <td colSpan={selectedTemplates.length + 1} className="py-2 px-4 font-medium text-gray-700 dark:text-gray-300">
                        Environment Variables
                      </td>
                    </tr>
                    {allEnv.map(env => (
                      <tr key={env}>
                        <td className="py-2 px-4 text-gray-500 dark:text-gray-400 text-sm">{env}</td>
                        {selectedTemplates.map(t => (
                          <td key={t.name} className="py-2 px-4">
                            {t.requires?.env?.includes(env) ? (
                              <CheckCircle className="w-5 h-5 text-yellow-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}

                    <tr className="bg-gray-50 dark:bg-gray-800/50">
                      <td colSpan={selectedTemplates.length + 1} className="py-2 px-4 font-medium text-gray-700 dark:text-gray-300">
                        CLI Commands
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">Run</td>
                      {selectedTemplates.map(t => (
                        <td key={t.name} className="py-3 px-4">
                          <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                            praisonai templates run {t.name}
                          </code>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <Plus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">Select templates above to compare them side by side.</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
