import { useEffect, useRef } from 'react'
import { useDocumentStore } from '../stores/documentStore'

export function useAutoSave() {
  const { documents, updateDocument } = useDocumentStore()
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    documents.forEach((doc) => {
      updateDocument(doc.id, { isSaved: true })
    })
  }, [documents, updateDocument])

  const scheduleAutoSave = (id: string, content: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      updateDocument(id, { content, isSaved: true })
    }, 2000)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return { scheduleAutoSave }
}
