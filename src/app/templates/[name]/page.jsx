import fs from 'fs'
import path from 'path'
import TemplateDetailClient from './TemplateDetailClient'

export async function generateStaticParams() {
  const templatesPath = path.join(process.cwd(), 'public', 'data', 'templates.json')
  
  try {
    const data = JSON.parse(fs.readFileSync(templatesPath, 'utf-8'))
    return data.templates.map((t) => ({
      name: t.name,
    }))
  } catch (e) {
    return []
  }
}

export default function TemplateDetail({ params }) {
  return <TemplateDetailClient name={params.name} />
}
