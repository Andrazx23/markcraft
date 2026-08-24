import { useRef } from 'react'
import { useDocumentStore } from '../stores/documentStore'

export function useAutoSave() {
  const updateDocument = useDocumentStore((s) => s.updateDocument)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scheduleAutoSave = (id: string, content: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      updateDocument(id, { content, isSaved: true })
    }, 2000)
  }

  return { scheduleAutoSave }
}
