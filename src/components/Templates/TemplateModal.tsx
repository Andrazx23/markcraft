import React, { useState } from 'react'
import { useDocumentStore } from '../../stores/documentStore'

interface Template {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  filename: string
}

const TEMPLATES: Template[] = [
  {
    id: 'readme',
    name: 'README',
    description: 'Project documentation template',
    filename: 'readme.md',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="2" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 6h8M6 9h6M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'blog-post',
    name: 'Blog Post',
    description: 'Article or blog post template',
    filename: 'blog-post.md',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="2" y="3" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 7h8M6 10h6M6 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'meeting-notes',
    name: 'Meeting Notes',
    description: 'Structured meeting notes with action items',
    filename: 'meeting-notes.md',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 6v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'changelog',
    name: 'Changelog',
    description: 'Track project version history',
    filename: 'changelog.md',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 6h12M4 10h8M4 14h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'resume',
    name: 'Resume',
    description: 'Professional resume/CV template',
    filename: 'resume.md',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 17c0-3 3-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
]

interface TemplateModalProps {
  onClose: () => void
}

export function TemplateModal({ onClose }: TemplateModalProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const { createDocument } = useDocumentStore()

  const handleUse = () => {
    if (!selected) return
    const template = TEMPLATES.find((t) => t.id === selected)
    if (!template) return

    const now = new Date()
    const dateStr = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

    let content = ''
    let name = template.name

    switch (template.id) {
      case 'readme':
        content = `# New Project\n\nA brief description of your project.\n\n## Getting Started\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\n## Features\n\n- Feature 1\n- Feature 2\n- Feature 3\n`
        break
      case 'blog-post':
        content = `---\ntitle: "New Blog Post"\ndate: "${dateStr}"\n---\n\n# New Blog Post\n\n*Estimated reading time: 5 min*\n\n## Introduction\n\nStart writing your introduction here.\n\n## Main Content\n\nYour content goes here.\n\n## Conclusion\n\nWrap up your post here.\n`
        break
      case 'meeting-notes':
        content = `# Meeting Notes — ${dateStr}\n\n**Attendees:** \n**Location:** \n\n---\n\n## Agenda\n\n1. \n\n## Discussion Points\n\n### \n\n**Notes:**\n- \n\n**Action Items:**\n- [ ] \n\n## Decisions Made\n\n1. \n\n## Next Meeting\n\n**Date:** \n`
        break
      case 'changelog':
        content = `# Changelog\n\n## [Unreleased]\n\n### Added\n- \n\n### Changed\n- \n\n### Fixed\n- \n`
        break
      case 'resume':
        content = `# Your Name\n\n**Your Title**\n\nemail@example.com | (555) 123-4567 | City, Country\n\n---\n\n## Summary\n\nA brief professional summary.\n\n## Experience\n\n### Job Title\n**Company Name** | Start – End\n\n- Achievement 1\n- Achievement 2\n\n## Education\n\n### Degree\n**University Name** | Graduation Year\n\n## Skills\n\n- Skill 1, Skill 2, Skill 3\n`
        break
    }

    createDocument(name, content)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg mx-4 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Choose a Template</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="p-4 grid gap-2">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => setSelected(tpl.id)}
              className={`flex items-center gap-3 p-3 rounded-lg text-left transition-all duration-150 ${
                selected === tpl.id
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 border border-transparent'
              }`}
            >
              <div className={`flex-shrink-0 ${selected === tpl.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}>
                {tpl.icon}
              </div>
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{tpl.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{tpl.description}</div>
              </div>
              {selected === tpl.id && (
                <div className="ml-auto">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-indigo-600 dark:text-indigo-400">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-2 p-4 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleUse}
            disabled={!selected}
            className="flex-1 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
          >
            Use Template
          </button>
        </div>
      </div>
    </div>
  )
}
