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

**MarkCraft** is a free, open-source Markdown editor with live preview, syntax highlighting, and multi-format export.

## Quick Start

- **Bold** text with \`Ctrl+B\`
- *Italic* text with \`Ctrl+I\`
- [Add links](https://example.com) with \`Ctrl+K\`
- Inline \`code\` with backticks

## Features

- [x] Real-time markdown preview
- [x] Syntax highlighting
- [x] Dark / Light mode
- [x] Export to PDF, HTML, DOCX, MD
- [x] Split view with scroll sync
- [x] Multi-tab editing
- [x] Auto-save to browser storage

## Code Blocks

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}! Welcome to MarkCraft.\`;
}
\`\`\`

## Math

Inline math: $E = mc^2$

Block math:

$$
\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}
$$

## Tables

| Feature        | Status  |
|----------------|---------|
| PDF Export     | Done    |
| HTML Export    | Done    |
| DOCX Export    | Done    |
| Dark Mode      | Done    |

## Task Lists

- [x] Set up the project
- [x] Build the editor
- [ ] Your document starts here!

---

> Start writing by clearing this document!
`

export default function App() {
  const documents = useDocumentStore((s) => s.documents)
  const activeDocId = useDocumentStore((s) => s.activeDocId)
  const createDocument = useDocumentStore((s) => s.createDocument)
  const updateDocument = useDocumentStore((s) => s.updateDocument)
  const setActiveDoc = useDocumentStore((s) => s.setActiveDoc)
  const closeDocument = useDocumentStore((s) => s.closeDocument)
  const getActiveDoc = useDocumentStore((s) => s.getActiveDoc)

  const viewMode = useSettingsStore((s) => s.viewMode)
  const splitRatio = useSettingsStore((s) => s.splitRatio)
  const setSplitRatio = useSettingsStore((s) => s.setSplitRatio)
  const focusMode = useSettingsStore((s) => s.focusMode)
  const sidebarOpen = useSettingsStore((s) => s.sidebarOpen)
  const applyTheme = useSettingsStore((s) => s.applyTheme)
  const setSidebarTab = useSettingsStore((s) => s.setSidebarTab)

  const findOpen = useEditorStore((s) => s.findOpen)
  const openFind = useEditorStore((s) => s.openFind)
  const closeFind = useEditorStore((s) => s.closeFind)

  const [content, setContent] = useState('')
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  const editorScrollRef = useRef<HTMLDivElement>(null)
  const previewScrollRef = useRef<HTMLDivElement>(null)
  const { scheduleAutoSave } = useAutoSave()
  const initialized = useRef(false)

  // Initialize
  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    applyTheme()

    if (documents.length === 0) {
      createDocument('Welcome', WELCOME_CONTENT)
    }
  }, [])

  // Sync content from active doc
  useEffect(() => {
    const doc = getActiveDoc()
    if (doc) {
      setContent(doc.content)
    }
  }, [activeDocId])

  // Scroll sync
  useScrollSync(editorScrollRef, previewScrollRef, viewMode === 'split')

  // Command palette keyboard shortcut
  useEffect(() => {
    const keyHandler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault()
        setCommandPaletteOpen(true)
      }
    }
    document.addEventListener('keydown', keyHandler)
    return () => document.removeEventListener('keydown', keyHandler)
  }, [])

  const handleEditorChange = useCallback(
    (newContent: string) => {
      setContent(newContent)
      const id = useDocumentStore.getState().activeDocId
      if (id) {
        updateDocument(id, { content: newContent })
        scheduleAutoSave(id, newContent)
      }
    },
    [updateDocument, scheduleAutoSave]
  )

  const handleInsertMarkdown = useCallback((_before: string, _after?: string) => {}, [])

  useKeyboardShortcuts(handleInsertMarkdown)

  const handleNewDocument = useCallback(() => createDocument(), [createDocument])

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
    if (doc) downloadFile(doc.content, `${doc.title}.md`)
  }, [getActiveDoc])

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
        <MarkdownEditor value={content} onChange={handleEditorChange} />
      </div>
      <StatusBar text={content} cursorPosition={{ line: 1, column: 1 }} />
    </div>
  )

  const previewEl = (
    <div ref={previewScrollRef} className="h-full overflow-auto bg-white dark:bg-slate-900">
      <MarkdownPreview content={content} className="p-6 md:p-8 max-w-4xl mx-auto" />
    </div>
  )

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {!focusMode && <Header />}
      <div className="flex-1 flex overflow-hidden relative">
        {!focusMode && sidebarOpen && <Sidebar />}
        <div className="flex-1 overflow-hidden">
          {viewMode === 'split' && (
            <SplitPane left={editorEl} right={previewEl} splitRatio={splitRatio} onSplitChange={setSplitRatio} />
          )}
          {viewMode === 'editor' && <div className="h-full w-full">{editorEl}</div>}
          {viewMode === 'preview' && <div className="h-full w-full">{previewEl}</div>}
        </div>
      </div>
      {commandPaletteOpen && <CommandPalette />}
    </div>
  )
}
