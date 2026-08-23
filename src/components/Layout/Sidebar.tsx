import React, { useEffect, useRef } from 'react'
import { useSettingsStore } from '../../stores/settingsStore'
import { useDocumentStore } from '../../stores/documentStore'

interface TocEntry {
  id: string
  text: string
  level: number
}

// --- Icons ---
function OutlineIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M2 4h12M2 8h8M2 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function FilesIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M2 4V3a1 1 0 0 1 1-1h4l2 2h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function CheatsheetIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 6h6M5 8.5h4M5 11h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

const tabs = [
  { id: 'outline', label: 'Outline', icon: <OutlineIcon /> },
  { id: 'files', label: 'Files', icon: <FilesIcon /> },
  { id: 'cheatsheet', label: 'Cheatsheet', icon: <CheatsheetIcon /> },
] as const

// Cheatsheet content
const cheatsheetItems = [
  { syntax: '# Heading 1', desc: 'Biggest heading' },
  { syntax: '## Heading 2', desc: 'Medium heading' },
  { syntax: '### Heading 3', desc: 'Small heading' },
  { syntax: '**bold**', desc: 'Bold text' },
  { syntax: '*italic*', desc: 'Italic text' },
  { syntax: '~~strikethrough~~', desc: 'Strikethrough' },
  { syntax: '[text](url)', desc: 'Hyperlink' },
  { syntax: '![alt](img-url)', desc: 'Image' },
  { syntax: '`inline code`', desc: 'Inline code' },
  { syntax: '```block```', desc: 'Code block' },
  { syntax: '> quote', desc: 'Blockquote' },
  { syntax: '- item', desc: 'Unordered list' },
  { syntax: '1. item', desc: 'Ordered list' },
  { syntax: '- [ ] task', desc: 'Task item' },
  { syntax: '---', desc: 'Horizontal rule' },
  { syntax: '| col | col |', desc: 'Table' },
  { syntax: '$$math$$', desc: 'Math block' },
  { syntax: '```mermaid', desc: 'Diagram block' },
]

function extractToc(htmlContent: string): TocEntry[] {
  const matches = [...htmlContent.matchAll(/<h([1-6])[^>]*id="([^"]*)"[^>]*>(.*?)<\/h[1-6]>/gi)]
  return matches.map((m) => ({
    level: parseInt(m[1]),
    id: m[2],
    text: m[3].replace(/<[^>]+>/g, ''),
  }))
}

export function Sidebar() {
  const { sidebarOpen, sidebarTab, setSidebarTab, toggleSidebar } = useSettingsStore()
  const { documents, activeDocId, setActiveDoc, closeDocument } = useDocumentStore()
  const contentRef = useRef<HTMLDivElement>(null)

  // Listen for toc updates from preview
  const [toc, setToc] = React.useState<TocEntry[]>([])

  useEffect(() => {
    function handleTocUpdate(e: Event) {
      const custom = e as CustomEvent<TocEntry[]>
      setToc(custom.detail)
    }
    document.addEventListener('tocUpdate', handleTocUpdate)
    return () => document.removeEventListener('tocUpdate', handleTocUpdate)
  }, [])

  // Sync scroll
  const handleTocClick = (id: string) => {
    document.dispatchEvent(new CustomEvent('scrollToHeading', { detail: id }))
  }

  const width = sidebarOpen ? 'w-64' : 'w-0'
  const opacity = sidebarOpen ? 'opacity-100' : 'opacity-0'
  const translate = sidebarOpen ? 'translate-x-0' : '-translate-x-full'

  return (
    <aside
      className={`h-full flex-shrink-0 border-r border-slate-200 dark:border-slate-700/60
        bg-white dark:bg-slate-900 transition-all duration-200 ease-in-out
        ${width} ${opacity} ${translate} overflow-hidden`}
    >
      {/* Tab Bar */}
      <div className="flex items-center h-9 border-b border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900">
        <div className="flex flex-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSidebarTab(tab.id)}
              title={tab.label}
              className={`flex items-center gap-1 px-3 h-9 text-xs transition-colors duration-150 border-b-2
                ${sidebarTab === tab.id
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
            >
              {tab.icon}
              <span className="hidden xl:inline">{tab.label}</span>
            </button>
          ))}
        </div>
        <button
          onClick={toggleSidebar}
          className="p-1.5 mr-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          title="Close Sidebar"
        >
          <CloseIcon />
        </button>
      </div>

      {/* Tab Content */}
      <div ref={contentRef} className="h-[calc(100%-36px)] overflow-y-auto">
        {sidebarTab === 'outline' && <OutlineTab toc={toc} onClick={handleTocClick} />}
        {sidebarTab === 'files' && (
          <FilesTab
            documents={documents}
            activeDocId={activeDocId}
            onSelect={setActiveDoc}
            onClose={closeDocument}
          />
        )}
        {sidebarTab === 'cheatsheet' && <CheatsheetTab />}
      </div>
    </aside>
  )
}

function OutlineTab({ toc, onClick }: { toc: TocEntry[]; onClick: (id: string) => void }) {
  if (toc.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 text-center">
        <OutlineIcon />
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          No headings found.
          <br />
          Add headings with # syntax.
        </p>
      </div>
    )
  }

  return (
    <nav className="py-2">
      {toc.map((entry, i) => (
        <button
          key={i}
          onClick={() => onClick(entry.id)}
          className="block w-full text-left px-3 py-1 text-xs text-slate-600 dark:text-slate-400
            hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate
            hover:bg-slate-50 dark:hover:bg-slate-800/50"
          style={{ paddingLeft: `${(entry.level - 1) * 12 + 12}px` }}
          title={entry.text}
        >
          {entry.text}
        </button>
      ))}
    </nav>
  )
}

function FilesTab({
  documents,
  activeDocId,
  onSelect,
  onClose,
}: {
  documents: { id: string; title: string }[]
  activeDocId: string | null
  onSelect: (id: string) => void
  onClose: (id: string) => void
}) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 text-center">
        <FilesIcon />
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          No open documents.
        </p>
      </div>
    )
  }

  return (
    <div className="py-1">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className={`group flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer transition-colors ${
            activeDocId === doc.id
              ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
          onClick={() => onSelect(doc.id)}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="flex-shrink-0">
            <path
              d="M9 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6L9 2z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M9 2v4h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="flex-1 truncate">{doc.title}</span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onClose(doc.id)
            }}
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
            title="Close"
          >
            <CloseIcon />
          </button>
        </div>
      ))}
    </div>
  )
}

function CheatsheetTab() {
  return (
    <div className="py-2 px-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
        Markdown Reference
      </p>
      <div className="space-y-0.5">
        {cheatsheetItems.map((item, i) => (
          <div key={i} className="flex items-start gap-2 py-0.5">
            <code className="flex-shrink-0 text-[10px] font-mono px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
              {item.syntax}
            </code>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate pt-0.5">
              {item.desc}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
