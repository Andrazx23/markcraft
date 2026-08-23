import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { useDocumentStore } from './stores/documentStore'
import { useSettingsStore } from './stores/settingsStore'
import { useEditorStore } from './stores/editorStore'
import { MarkdownEditor } from './components/Editor/MarkdownEditor'
import { Toolbar } from './components/Editor/Toolbar'
import { StatusBar } from './components/Editor/StatusBar'
import { EditorTabs } from './components/Editor/EditorTabs'
import { FindReplace } from './components/Editor/FindReplace'
import { default as MarkdownPreview } from './components/Preview/MarkdownPreview'
import { Header } from './components/Layout/Header'
import { SplitPane } from './components/Layout/SplitPane'
import { Sidebar } from './components/Layout/Sidebar'
import { CommandPalette } from './components/Layout/CommandPalette'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useAutoSave } from './hooks/useAutoSave'
import { useScrollSync } from './hooks/useScrollSync'
import { readFileAsText, downloadFile } from './utils/fileHelpers'

const WELCOME_CONTENT = `# Welcome to MarkCraft!

**MarkCraft** is a free, open-source Markdown editor with live preview, syntax highlighting, and multi-format export. Start writing something amazing!

## Quick Start

- **Bold** text with \`Ctrl+B\`
- *Italic* text with \`Ctrl+I\`
- [Add links](https://example.com) with \`Ctrl+K\`
- Inline \`code\` with backticks

## Features

- [x] Real-time markdown preview
- [x] Syntax highlighting for 100+ languages
- [x] Dark / Light mode
- [x] Export to PDF, HTML, DOCX, MD
- [x] Split view with scroll sync
- [x] Multi-tab editing
- [x] Auto-save to browser storage
- [ ] Your amazing document starts here!

## Code Blocks

\`\`\`javascript
// Beautiful syntax highlighting
function greet(name) {
  return \`Hello, \${name}! Welcome to MarkCraft.\`;
}

const languages = ['JavaScript', 'Python', 'Rust', 'Go', 'TypeScript'];
languages.forEach(lang => console.log(\`Learning: \${lang}\`));
\`\`\`

\`\`\`python
# Python example
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print([fibonacci(i) for i in range(10)])
\`\`\`

## Math

Inline math: $E = mc^2$

Block math:

$$
\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}
$$

## Tables

| Feature        | Status  | Notes                        |
|----------------|---------|------------------------------|
| PDF Export     | ✅ Done | Clean, styled output         |
| HTML Export    | ✅ Done | Standalone file              |
| DOCX Export    | ✅ Done | Word-compatible              |
| Dark Mode      | ✅ Done | System-aware auto-switch     |
| Vim Mode       | 🔜 Soon | Modal editing                |

## Blockquotes

> "The best way to predict the future is to create it."
> — Peter Drucker

## Task Lists

- [x] Set up the project
- [x] Implement the editor
- [ ] Add collaborative editing
- [ ] Deploy to production

## Links & Images

Check out the [GitHub repository](https://github.com/Andrazx23/markcraft) for more info.

---

> Start writing by clearing this document or opening a file!
`

export default function App() {
  const {
    documents,
    activeDocId,
    createDocument,
    updateDocument,
    setActiveDoc,
    closeDocument,
    openDocument,
    getActiveDoc,
  } = useDocumentStore()

  const { viewMode, splitRatio, setSplitRatio, focusMode, sidebarOpen, applyTheme } =
    useSettingsStore()
  const { findOpen, openFind, closeFind } = useEditorStore()

  const [content, setContent] = useState('')
  const [cursorPos, setCursorPos] = useState({ line: 1, column: 1 })
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [sidebarTab, setSidebarTab] = useState<'outline' | 'files' | 'cheatsheet'>('outline')

  const editorScrollRef = useRef<HTMLDivElement>(null)
  const previewScrollRef = useRef<HTMLDivElement>(null)
  const editorViewRef = useRef<any>(null)
  const { scheduleAutoSave } = useAutoSave()

  // Initialize theme and welcome document
  useEffect(() => {
    applyTheme()

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', () => {
      if (useSettingsStore.getState().theme === 'auto') {
        applyTheme()
      }
    })

    if (documents.length === 0) {
      createDocument('Welcome', WELCOME_CONTENT)
    }
  }, [])

  // Sync active doc content
  useEffect(() => {
    const doc = getActiveDoc()
    if (doc) {
      setContent(doc.content)
    }
  }, [activeDocId, documents])

  // Scroll sync
  useScrollSync(editorScrollRef, previewScrollRef, viewMode === 'split')

  // Command palette
  useEffect(() => {
    const handler = () => setCommandPaletteOpen(true)
    document.addEventListener('openCommandPalette', handler)
    const keyHandler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault()
        setCommandPaletteOpen(true)
      }
    }
    document.addEventListener('keydown', keyHandler)
    return () => {
      document.removeEventListener('openCommandPalette', handler)
      document.removeEventListener('keydown', keyHandler)
    }
  }, [])

  const handleEditorChange = useCallback(
    (newContent: string) => {
      setContent(newContent)
      if (activeDocId) {
        updateDocument(activeDocId, { content: newContent })
        scheduleAutoSave(activeDocId, newContent)
      }
    },
    [activeDocId, updateDocument, scheduleAutoSave]
  )

  const handleInsertMarkdown = useCallback((before: string, after?: string, placeholder?: string) => {
    // This is handled internally by the editor
  }, [])

  useKeyboardShortcuts(handleInsertMarkdown)

  // File operations
  const handleNewDocument = useCallback(() => {
    createDocument()
  }, [createDocument])

  const handleOpenFile = useCallback(async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.md,.markdown,.txt'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const text = await readFileAsText(file)
        const name = file.name.replace(/\.(md|markdown|txt)$/, '')
        createDocument(name, text)
      }
    }
    input.click()
  }, [createDocument])

  const handleSaveFile = useCallback(() => {
    const doc = getActiveDoc()
    if (doc) {
      downloadFile(doc.content, `${doc.title}.md`)
    }
  }, [getActiveDoc])

  // Command palette commands
  const commands = useMemo(
    () => [
      { id: 'new', label: 'New Document', shortcut: 'Ctrl+Shift+P', category: 'File', action: handleNewDocument },
      { id: 'open', label: 'Open File', shortcut: 'Ctrl+O', category: 'File', action: handleOpenFile },
      { id: 'save', label: 'Save / Download .md', shortcut: 'Ctrl+S', category: 'File', action: handleSaveFile },
      { id: 'view-editor', label: 'Editor Only', category: 'View', action: () => useSettingsStore.getState().setViewMode('editor') },
      { id: 'view-split', label: 'Split View', category: 'View', action: () => useSettingsStore.getState().setViewMode('split') },
      { id: 'view-preview', label: 'Preview Only', category: 'View', action: () => useSettingsStore.getState().setViewMode('preview') },
      { id: 'theme-toggle', label: 'Toggle Dark/Light Mode', category: 'View', action: () => {
        const { theme } = useSettingsStore.getState()
        useSettingsStore.getState().setTheme(theme === 'dark' ? 'light' : 'dark')
      }},
      { id: 'focus-mode', label: 'Toggle Focus Mode', shortcut: 'Ctrl+Shift+F', category: 'View', action: () => useSettingsStore.getState().toggleFocusMode() },
      { id: 'find', label: 'Find & Replace', shortcut: 'Ctrl+H', category: 'Edit', action: () => openFind() },
      { id: 'sidebar-outline', label: 'Show Outline', category: 'View', action: () => {
        setSidebarTab('outline')
        useSettingsStore.getState().setSidebarTab('outline')
      }},
    ],
    [handleNewDocument, handleOpenFile, handleSaveFile, openFind]
  )

  const editorEl = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      <EditorTabs
        documents={documents}
        activeDocId={activeDocId}
        onSelect={setActiveDoc}
        onClose={closeDocument}
        onNew={handleNewDocument}
      />
      <Toolbar onAction={() => {}} />
      {findOpen && <FindReplace onClose={closeFind} />}
      <div ref={editorScrollRef} className="flex-1 overflow-auto">
        <MarkdownEditor
          value={content}
          onChange={handleEditorChange}
        />
      </div>
      <StatusBar
        text={content}
        cursorPosition={cursorPos}
      />
    </div>
  )

  const previewEl = (
    <div ref={previewScrollRef} className="h-full overflow-auto bg-white dark:bg-slate-900">
      <MarkdownPreview content={content} className="p-6 md:p-8 max-w-4xl mx-auto" />
    </div>
  )

  const editorOnlyEl = <div className="h-full w-full">{editorEl}</div>
  const previewOnlyEl = <div className="h-full w-full">{previewEl}</div>

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {!focusMode && <Header />}

      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar */}
        {!focusMode && sidebarOpen && (
          <Sidebar />
        )}

        {/* Main content */}
        <div className="flex-1 overflow-hidden">
          {viewMode === 'split' && (
            <SplitPane
              left={editorEl}
              right={previewEl}
              splitRatio={splitRatio}
              onSplitChange={setSplitRatio}
            />
          )}
          {viewMode === 'editor' && editorOnlyEl}
          {viewMode === 'preview' && previewOnlyEl}
        </div>
      </div>

      {/* Command Palette */}
      {commandPaletteOpen && (
        <CommandPalette />
      )}
    </div>
  )
}
