import { useEffect, useCallback, useRef } from 'react'
import { useEditorStore } from '../stores/editorStore'
import { useDocumentStore } from '../stores/documentStore'
import { useSettingsStore } from '../stores/settingsStore'

export function useKeyboardShortcuts(
  insertMarkdown: (before: string, after?: string) => void
) {
  const { openFind, openReplace, closeFind, findOpen } = useEditorStore()
  const { createDocument } = useDocumentStore()
  const { setViewMode, viewMode, toggleFocusMode } = useSettingsStore()

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return

      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault()
          insertMarkdown('**', '**')
          break
        case 'i':
          e.preventDefault()
          insertMarkdown('*', '*')
          break
        case 'k':
          e.preventDefault()
          if (e.shiftKey) {
            insertMarkdown('```\n', '\n```')
          } else {
            insertMarkdown('[', '](url)')
          }
          break
        case 'h':
          e.preventDefault()
          if (e.shiftKey) {
            openReplace()
          } else {
            openFind()
          }
          break
        case 's':
          e.preventDefault()
          break
        case '\\':
          e.preventDefault()
          setViewMode(viewMode === 'split' ? 'editor' : 'split')
          break
        case 'p':
          if (e.shiftKey) {
            e.preventDefault()
            createDocument()
          }
          break
        default:
          break
      }

      if (e.key >= '1' && e.key <= '6' && !e.shiftKey && mod) {
        e.preventDefault()
        const level = parseInt(e.key)
        insertMarkdown('#'.repeat(level) + ' ', '')
      }

      if (e.shiftKey && e.key === 'F') {
        e.preventDefault()
        toggleFocusMode()
      }
    },
    [insertMarkdown, openFind, openReplace, setViewMode, viewMode, toggleFocusMode, createDocument]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
