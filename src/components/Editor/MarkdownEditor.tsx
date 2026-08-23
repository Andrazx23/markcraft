import React, { useCallback, useMemo, useEffect, useRef } from 'react'
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { search, openSearchPanel, closeSearchPanel } from '@codemirror/search'
import { vscodeDark } from '@uiw/codemirror-theme-vscode'
import { EditorView, ViewUpdate, keymap, lineNumbers, drawSelection, highlightActiveLine } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { useSettingsStore } from '../../stores/settingsStore'
import { useEditorStore } from '../../stores/editorStore'
import type { ToolbarAction } from './Toolbar'

const fontSize = 14
const lineWrap = true
const showLineNumbers = true
const spellCheck = false
const tabSize = 2
const findOpen = false

interface MarkdownEditorProps {
  value: string
  onChange?: (value: string) => void
  insertMarkdown?: (before: string, after: string, placeholder?: string) => void
  onUpdateRef?: React.MutableRefObject<((view: ViewUpdate) => void) | null>
  onCursorRef?: React.MutableRefObject<((view: ViewUpdate) => void) | null>
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  insertMarkdown,
  onUpdateRef,
  onCursorRef,
}) => {
  const editorRef = useRef<ReactCodeMirrorRef>(null)
  const internalInsertRef = useRef<((before: string, after: string, placeholder?: string) => void) | null>(null)
  const theme = useSettingsStore((s) => s.theme)

  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      if (theme === 'auto') {
        document.documentElement.classList.toggle('dark', mq.matches)
      }
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [theme])

  const handleUpdate = useCallback((update: ViewUpdate) => {
    if (onUpdateRef) {
      onUpdateRef.current = (u: ViewUpdate) => {
        if (u.docChanged && onChange) {
          onChange(u.state.doc.toString())
        }
      }
      onUpdateRef.current(update)
    }
    if (onCursorRef) {
      onCursorRef.current = (u: ViewUpdate) => {
        // cursor position tracking handled by parent
      }
      onCursorRef.current(update)
    }
  }, [onChange, onUpdateRef, onCursorRef])

  const customTheme = useMemo(() => {
    if (!isDark) {
      return EditorView.theme({
        '&': {
          backgroundColor: '#ffffff',
          color: '#1e1e1e',
          height: '100%',
        },
        '.cm-content': {
          caretColor: '#0066cc',
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Source Code Pro', monospace",
          fontSize: `${fontSize}px`,
          padding: '16px 0',
        },
        '.cm-cursor': {
          borderLeftColor: '#0066cc',
          borderLeftWidth: '2px',
        },
        '.cm-activeLine': {
          backgroundColor: 'rgba(0, 0, 0, 0.03)',
        },
        '.cm-activeLineGutter': {
          backgroundColor: 'rgba(99, 102, 241, 0.08)',
        },
        '.cm-gutters': {
          backgroundColor: '#f8f9fa',
          color: '#999',
          border: 'none',
          borderRight: '1px solid rgba(0,0,0,0.08)',
          paddingRight: '8px',
        },
        '.cm-lineNumbers .cm-gutterElement': {
          paddingLeft: '8px',
          minWidth: '40px',
        },
        '.cm-selectionBackground, ::selection': {
          backgroundColor: 'rgba(99, 102, 241, 0.15) !important',
        },
        '&.cm-focused .cm-selectionBackground': {
          backgroundColor: 'rgba(99, 102, 241, 0.2) !important',
        },
        '.cm-matchingBracket': {
          backgroundColor: 'rgba(255, 200, 0, 0.2)',
          outline: '1px solid rgba(255, 200, 0, 0.5)',
        },
      }, { dark: false })
    }
    return EditorView.theme({
      '&': {
        backgroundColor: '#1e1e1e',
        color: '#d4d4d4',
        height: '100%',
      },
      '.cm-content': {
        caretColor: '#569cd6',
        fontFamily: "'JetBrains Mono', 'Fira Code', 'Source Code Pro', monospace",
        fontSize: `${fontSize}px`,
        padding: '16px 0',
      },
      '.cm-cursor': {
        borderLeftColor: '#569cd6',
        borderLeftWidth: '2px',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'rgba(99, 102, 241, 0.12)',
      },
      '.cm-gutters': {
        backgroundColor: '#252526',
        color: '#6e6e6e',
        border: 'none',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        paddingRight: '8px',
      },
      '.cm-lineNumbers .cm-gutterElement': {
        paddingLeft: '8px',
        minWidth: '40px',
      },
      '.cm-selectionBackground, ::selection': {
        backgroundColor: 'rgba(88, 124, 221, 0.25) !important',
      },
      '&.cm-focused .cm-selectionBackground': {
        backgroundColor: 'rgba(88, 124, 221, 0.3) !important',
      },
      '.cm-matchingBracket': {
        backgroundColor: 'rgba(255, 200, 0, 0.15)',
        outline: '1px solid rgba(255, 200, 0, 0.4)',
      },
    }, { dark: true })
  }, [isDark, fontSize])

  const handleToolbarAction = useCallback((action: ToolbarAction) => {
    const view = editorRef.current?.view
    if (!view) return

    const state = view.state
    const { from, to } = state.selection.main
    const selected = state.sliceDoc(from, to)

    let before = ''
    let after = ''
    let replacement = ''
    let cursorOffset = 0

    switch (action) {
      case 'bold':
        before = '**'
        after = '**'
        replacement = selected ? `**${selected}**` : 'bold text'
        cursorOffset = selected ? 0 : -2
        break
      case 'italic':
        before = '_'
        after = '_'
        replacement = selected ? `_${selected}_` : 'italic text'
        cursorOffset = selected ? 0 : -2
        break
      case 'strikethrough':
        before = '~~'
        after = '~~'
        replacement = selected ? `~~${selected}~~` : 'strikethrough text'
        cursorOffset = selected ? 0 : -4
        break
      case 'h1':
        replacement = `# ${selected || 'Heading 1'}`
        cursorOffset = 0
        break
      case 'h2':
        replacement = `## ${selected || 'Heading 2'}`
        cursorOffset = 0
        break
      case 'h3':
        replacement = `### ${selected || 'Heading 3'}`
        cursorOffset = 0
        break
      case 'h4':
        replacement = `#### ${selected || 'Heading 4'}`
        cursorOffset = 0
        break
      case 'h5':
        replacement = `##### ${selected || 'Heading 5'}`
        cursorOffset = 0
        break
      case 'h6':
        replacement = `###### ${selected || 'Heading 6'}`
        cursorOffset = 0
        break
      case 'link':
        if (selected) {
          replacement = `[${selected}](url)`
          cursorOffset = -1
        } else {
          replacement = '[link text](url)'
          cursorOffset = -5
        }
        break
      case 'image':
        if (selected) {
          replacement = `![${selected}](image-url)`
          cursorOffset = -1
        } else {
          replacement = '![alt text](image-url)'
          cursorOffset = -1
        }
        break
      case 'code':
        before = '`'
        after = '`'
        replacement = selected ? `\`${selected}\`` : '`code`'
        cursorOffset = selected ? 0 : -1
        break
      case 'codeblock':
        if (selected && selected.includes('\n')) {
          replacement = `\`\`\`\n${selected}\n\`\`\``
        } else {
          replacement = `\`\`\`\ncode block\n\`\`\``
          cursorOffset = -4
        }
        break
      case 'table':
        replacement = `| Column 1 | Column 2 | Column 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |`
        cursorOffset = 0
        break
      case 'ul':
        if (selected) {
          replacement = selected.split('\n').map(line => `- ${line}`).join('\n')
        } else {
          replacement = '- list item'
        }
        break
      case 'ol':
        if (selected) {
          replacement = selected.split('\n').map((line, i) => `${i + 1}. ${line}`).join('\n')
        } else {
          replacement = '1. list item'
        }
        break
      case 'blockquote':
        if (selected) {
          replacement = selected.split('\n').map(line => `> ${line}`).join('\n')
        } else {
          replacement = '> blockquote'
        }
        break
      case 'hr':
        replacement = '\n---\n'
        cursorOffset = 0
        break
    }

    view.dispatch({
      changes: { from, to, insert: replacement },
      selection: { anchor: from + replacement.length + cursorOffset },
    })
    view.focus()
  }, [])

  const insertMarkdownAtCursor = useCallback((before: string, after: string, placeholder?: string) => {
    const view = editorRef.current?.view
    if (!view) return

    const { from, to } = view.state.selection.main
    const selected = view.state.sliceDoc(from, to)
    const text = selected || placeholder || ''

    view.dispatch({
      changes: { from, to, insert: `${before}${text}${after}` },
      selection: { anchor: from + before.length + text.length },
    })
    view.focus()
    if (insertMarkdown) {
      insertMarkdown(before, after, placeholder)
    }
  }, [insertMarkdown])

  useEffect(() => {
    internalInsertRef.current = insertMarkdownAtCursor
  }, [insertMarkdownAtCursor])

  const extensions = useMemo(() => {
    const exts: any[] = [
      markdown({ base: markdownLanguage, codeLanguages: languages }),
      search({ top: true }),
      history(),
      drawSelection(),
      highlightActiveLine(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      EditorView.lineWrapping,
      customTheme,
      EditorView.updateListener.of(handleUpdate),
    ]

    if (lineWrap) {
      exts.push(EditorView.lineWrapping)
    }

    if (showLineNumbers) {
      exts.push(lineNumbers())
    }

    if (spellCheck) {
      exts.push(EditorView.contentAttributes.of({ spellcheck: 'true' }))
    }

    return exts
  }, [lineWrap, showLineNumbers, spellCheck, customTheme, handleUpdate])

  useEffect(() => {
    if (findOpen) {
      const view = editorRef.current?.view
      if (view) {
        openSearchPanel(view)
      }
    } else {
      const view = editorRef.current?.view
      if (view) {
        closeSearchPanel(view)
      }
    }
  }, [findOpen])

  return (
    <div className="h-full w-full overflow-hidden">
      <CodeMirror
        ref={editorRef}
        value={value}
        onChange={onChange}
        extensions={extensions}
        theme={isDark ? vscodeDark : undefined}
        className="h-full"
        height="100%"
        basicSetup={false}
        placeholder="Start writing..."
        indentWithTab={false}
      />
    </div>
  )
}

export type { MarkdownEditorProps }
