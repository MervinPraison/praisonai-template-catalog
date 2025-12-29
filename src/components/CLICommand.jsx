'use client'

import { Terminal } from 'lucide-react'
import CopyButton from './CopyButton'

export default function CLICommand({ command, description }) {
  return (
    <div className="bg-gray-900 dark:bg-gray-950 rounded-lg overflow-hidden">
      {description && (
        <div className="px-4 py-2 bg-gray-800 dark:bg-gray-900 border-b border-gray-700">
          <span className="text-sm text-gray-400">{description}</span>
        </div>
      )}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3 overflow-x-auto">
          <Terminal className="w-4 h-4 text-gray-500 flex-shrink-0" />
          <code className="text-sm text-green-400 font-mono whitespace-nowrap">{command}</code>
        </div>
        <CopyButton text={command} className="flex-shrink-0 ml-2" />
      </div>
    </div>
  )
}
