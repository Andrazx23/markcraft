import { useEffect, useCallback } from 'react'
import { useEditorStore } from '../stores/editorStore'
import { useDocumentStore } from '../stores/documentStore'
import { useSettingsStore } from '../stores/settingsStore'

export function useKeyboardShortcuts(_insertMarkdown: (before: string, after?: string) => void) {
  const openFind = useEditorStore((s) => s.openFind)
  const openReplace = useEditorStore((s) => s.openReplace)
  const createDocument = useDocumentStore((s) => s.createDocument)
  const setViewMode = useSettingsStore((s) => s.setViewMode)
  const viewMode = useSettingsStore((s) => s.viewMode)
  const toggleFocusMode = useSettingsStore((s) => s.toggleFocusMode)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return

      switch (e.key.toLowerCase()) {
        case 'h':
          if (e.shiftKey) openReplace()
          else openFind()
          break
        case '\\':
          setViewMode(viewMode === 'split' ? 'editor' : 'split')
          break
        case 'p':
          if (e.shiftKey) createDocument()
          break
        case 'f':
          if (e.shiftKey) toggleFocusMode()
          break
      }
    },
    [openFind, openReplace, setViewMode, viewMode, toggleFocusMode, createDocument]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
