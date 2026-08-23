import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useSettingsStore } from '../../stores/settingsStore'
import { useDocumentStore } from '../../stores/documentStore'
import { useEditorStore } from '../../stores/editorStore'

interface CommandItem {
  id: string
  label: string
  shortcut?: string
  icon?: React.ReactNode
  category: string
  action: () => void
}

function fuzzyMatch(query: string, text: string): boolean {
  const q = query.toLowerCase()
  const t = text.toLowerCase()
  let qi = 0
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++
  }
  return qi === q.length
}

function highlightMatch(query: string, text: string): React.ReactNode {
  if (!query) return text
  const q = query.toLowerCase()
  const t = text.toLowerCase()
  const result: React.ReactNode[] = []
  let qi = 0
  let lastIdx = 0
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) {
      if (i > lastIdx) result.push(text.slice(lastIdx, i))
      result.push(
        <span key={i} className="text-indigo-500 font-semibold">
          {text[i]}
        </span>
      )
      lastIdx = i + 1
      qi++
    }
  }
  if (lastIdx < text.length) result.push(text.slice(lastIdx))
  return result.length > 0 ? result : text
}

// --- Icons ---
function NewDocIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M9 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6L9 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 2v4h4M8 10h4M8 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function OpenIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M2 5V3a1 1 0 0 1 1-1h4l2 2h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function SaveIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M13 14H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h8l3 3v8a1 1 0 0 1-1 1z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 14v-4h6v4M5 10h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function PreviewIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function ThemeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function FocusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M2 5V2h3M11 2h3v3M2 11v3h3M11 14h3v-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1.5v1.2M8 13.3v1.2M1.5 8h1.2M13.3 8h1.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.5 10.5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function ExportIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 11v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function FindIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.5 10.5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SidebarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 2v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const { setViewMode, viewMode, toggleFocusMode, toggleSidebar, setTheme, theme } = useSettingsStore()
  const { createDocument } = useDocumentStore()
  const { openFind } = useEditorStore()

  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  const commands: CommandItem[] = useMemo(() => [
    {
      id: 'new-doc',
      label: 'New Document',
      shortcut: 'Ctrl+Shift+P',
      icon: <NewDocIcon />,
      category: 'File',
      action: () => { createDocument(); setOpen(false) },
    },
    {
      id: 'open-file',
      label: 'Open File',
      shortcut: 'Ctrl+O',
      icon: <OpenIcon />,
      category: 'File',
      action: () => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = '.md,.markdown,.txt'
        input.onchange = async () => {
          const file = input.files?.[0]
          if (file) {
            const content = await file.text()
            const name = file.name.replace(/\.[^.]+$/, '')
            createDocument(name, content)
          }
        }
        input.click()
        setOpen(false)
      },
    },
    {
      id: 'save',
      label: 'Save',
      shortcut: 'Ctrl+S',
      icon: <SaveIcon />,
      category: 'File',
      action: () => { document.dispatchEvent(new CustomEvent('saveDocument')); setOpen(false) },
    },
    {
      id: 'toggle-preview',
      label: 'Toggle Preview',
      shortcut: 'Ctrl+\\',
      icon: <PreviewIcon />,
      category: 'View',
      action: () => { setViewMode(viewMode === 'preview' ? 'split' : 'preview'); setOpen(false) },
    },
    {
      id: 'editor-only',
      label: 'Editor Only View',
      shortcut: '',
      icon: <PreviewIcon />,
      category: 'View',
      action: () => { setViewMode('editor'); setOpen(false) },
    },
    {
      id: 'split-view',
      label: 'Split View',
      shortcut: '',
      icon: <PreviewIcon />,
      category: 'View',
      action: () => { setViewMode('split'); setOpen(false) },
    },
    {
      id: 'toggle-theme',
      label: `Switch to ${isDark ? 'Light' : 'Dark'} Mode`,
      shortcut: '',
      icon: <ThemeIcon />,
      category: 'View',
      action: () => { setTheme(isDark ? 'light' : 'dark'); setOpen(false) },
    },
    {
      id: 'focus-mode',
      label: 'Toggle Focus Mode',
      shortcut: 'Ctrl+Shift+F',
      icon: <FocusIcon />,
      category: 'View',
      action: () => { toggleFocusMode(); setOpen(false) },
    },
    {
      id: 'toggle-sidebar',
      label: 'Toggle Sidebar',
      shortcut: 'Ctrl+B',
      icon: <SidebarIcon />,
      category: 'View',
      action: () => { toggleSidebar(); setOpen(false) },
    },
    {
      id: 'find',
      label: 'Find',
      shortcut: 'Ctrl+H',
      icon: <FindIcon />,
      category: 'Edit',
      action: () => { openFind(); setOpen(false) },
    },
    {
      id: 'export-pdf',
      label: 'Export as PDF',
      shortcut: '',
      icon: <ExportIcon />,
      category: 'Export',
      action: () => { document.dispatchEvent(new CustomEvent('exportDocument', { detail: 'pdf' })); setOpen(false) },
    },
    {
      id: 'export-html',
      label: 'Export as HTML',
      shortcut: '',
      icon: <ExportIcon />,
      category: 'Export',
      action: () => { document.dispatchEvent(new CustomEvent('exportDocument', { detail: 'html' })); setOpen(false) },
    },
    {
      id: 'export-docx',
      label: 'Export as DOCX',
      shortcut: '',
      icon: <ExportIcon />,
      category: 'Export',
      action: () => { document.dispatchEvent(new CustomEvent('exportDocument', { detail: 'docx' })); setOpen(false) },
    },
    {
      id: 'export-md',
      label: 'Export as Markdown',
      shortcut: '',
      icon: <ExportIcon />,
      category: 'Export',
      action: () => { document.dispatchEvent(new CustomEvent('exportDocument', { detail: 'md' })); setOpen(false) },
    },
    {
      id: 'settings',
      label: 'Open Settings',
      shortcut: '',
      icon: <SettingsIcon />,
      category: 'App',
      action: () => { document.dispatchEvent(new CustomEvent('openSettings')); setOpen(false) },
    },
  ], [createDocument, setViewMode, viewMode, toggleFocusMode, toggleSidebar, setTheme, isDark, openFind])

  const filtered = useMemo(() => {
    if (!query.trim()) return commands
    return commands.filter((cmd) => fuzzyMatch(query, cmd.label))
  }, [commands, query])

  // Group by category
  const grouped = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {}
    for (const cmd of filtered) {
      if (!groups[cmd.category]) groups[cmd.category] = []
      groups[cmd.category].push(cmd)
    }
    return groups
  }, [filtered])

  // Reset selection when filtered changes
  useEffect(() => { setSelectedIndex(0) }, [query])

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1))
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex((i) => Math.max(i - 1, 0))
          break
        case 'Enter':
          e.preventDefault()
          if (filtered[selectedIndex]) filtered[selectedIndex].action()
          break
        case 'Escape':
          setOpen(false)
          break
      }
    },
    [filtered, selectedIndex]
  )

  // Global Ctrl+P listener
  useEffect(() => {
    function handleOpen(e: Event) {
      setOpen(true)
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 10)
    }
    document.addEventListener('openCommandPalette', handleOpen)
    return () => document.removeEventListener('openCommandPalette', handleOpen)
  }, [])

  // Scroll selected into view
  useEffect(() => {
    if (!listRef.current) return
    const items = listRef.current.querySelectorAll('[data-command-item]')
    items[selectedIndex]?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  if (!open) return null

  // Build flat list with group headers for keyboard nav
  let flatIdx = 0
  const flatMap: { item: CommandItem | null; isHeader: boolean; group: string }[] = []
  for (const [group, items] of Object.entries(grouped)) {
    flatMap.push({ item: null, isHeader: true, group })
    for (const item of items) {
      flatMap.push({ item, isHeader: false, group })
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      onMouseDown={() => setOpen(false)}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" />

      {/* Modal */}
      <div
        className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700
          overflow-hidden animate-fade-in"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700">
          <SearchIcon />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500">
            ESC
          </kbd>
        </div>

        {/* Command list */}
        <div ref={listRef} className="max-h-80 overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-400 dark:text-slate-500">
              No commands found
            </div>
          ) : (
            Object.entries(grouped).map(([group, items]) => (
              <div key={group}>
                <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-1">
                  {group}
                </div>
                {items.map((cmd) => {
                  const idx = flatMap.findIndex(
                    (f) => !f.isHeader && f.item?.id === cmd.id
                  )
                  const isSelected = flatIdx === selectedIndex
                  if (!isSelected) flatIdx = idx + 1
                  return (
                    <div
                      key={cmd.id}
                      data-command-item
                      className={`flex items-center gap-3 px-4 py-2 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-900/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'
                      }`}
                      onMouseEnter={() => {
                        const gIdx = flatMap.findIndex(
                          (f) => !f.isHeader && f.item?.id === cmd.id
                        )
                        setSelectedIndex(gIdx)
                      }}
                      onClick={() => cmd.action()}
                    >
                      <span className="text-slate-500 dark:text-slate-400 w-4 flex-shrink-0">
                        {cmd.icon}
                      </span>
                      <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">
                        {highlightMatch(query, cmd.label)}
                      </span>
                      {cmd.shortcut && (
                        <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500">
                          {cmd.shortcut}
                        </kbd>
                      )}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-2 border-t border-slate-100 dark:border-slate-700 text-[10px] text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1">
            <kbd className="font-mono px-1 rounded bg-slate-100 dark:bg-slate-700">↑↓</kbd> Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="font-mono px-1 rounded bg-slate-100 dark:bg-slate-700">↵</kbd> Execute
          </span>
          <span className="flex items-center gap-1">
            <kbd className="font-mono px-1 rounded bg-slate-100 dark:bg-slate-700">Esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  )
}
