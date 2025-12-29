'use client'

import { Package, Tag, Terminal, ExternalLink } from 'lucide-react'

export default function TemplateCard({ template }) {
  const { name, version, description, tags, requires, category, difficulty } = template

  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    intermediate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    advanced: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }

  return (
    <a
      href={`/templates/${name}/`}
      className="block bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 rounded-lg flex items-center justify-center">
            <Package className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{name}</h3>
            <span className="text-xs text-gray-500 dark:text-gray-400">v{version}</span>
          </div>
        </div>
        {difficulty && (
          <span className={`text-xs px-2 py-1 rounded-full ${difficultyColors[difficulty] || difficultyColors.intermediate}`}>
            {difficulty}
          </span>
        )}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
        {description}
      </p>

      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md"
            >
              <Tag className="w-3 h-3" />
              {tag}
            </span>
          ))}
          {tags.length > 4 && (
            <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">
              +{tags.length - 4} more
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          {requires?.tools && requires.tools.length > 0 && (
            <span className="flex items-center gap-1">
              <Terminal className="w-3 h-3" />
              {requires.tools.length} tool{requires.tools.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <span className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1">
          View details
          <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </a>
  )
}
