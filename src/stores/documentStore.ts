import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Document } from '../types/editor'

interface DocumentStore {
  documents: Document[]
  activeDocId: string | null
  recentFiles: string[]

  createDocument: (title?: string, content?: string) => Document
  openDocument: (doc: Document) => void
  updateDocument: (id: string, updates: Partial<Document>) => void
  deleteDocument: (id: string) => void
  setActiveDoc: (id: string) => void
  closeDocument: (id: string) => void
  getActiveDoc: () => Document | null
  importDocuments: (docs: Document[]) => void
  addToRecent: (id: string) => void
}

const generateId = () => Math.random().toString(36).substring(2, 15)

export const useDocumentStore = create<DocumentStore>()(
  persist(
    (set, get) => ({
      documents: [],
      activeDocId: null,
      recentFiles: [],

      createDocument: (title = 'Untitled', content = '') => {
        const doc: Document = {
          id: generateId(),
          title,
          content,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          isSaved: false,
        }
        set((s) => ({
          documents: [doc, ...s.documents],
          activeDocId: doc.id,
        }))
        return doc
      },

      openDocument: (doc) => {
        set((s) => ({
          documents: [
            doc,
            ...s.documents.filter((d) => d.id !== doc.id),
          ],
          activeDocId: doc.id,
        }))
        get().addToRecent(doc.id)
      },

      updateDocument: (id, updates) => {
        set((s) => ({
          documents: s.documents.map((d) =>
            d.id === id ? { ...d, ...updates, updatedAt: Date.now() } : d
          ),
        }))
      },

      deleteDocument: (id) => {
        set((s) => {
          const remaining = s.documents.filter((d) => d.id !== id)
          const newActive =
            s.activeDocId === id
              ? remaining.length > 0
                ? remaining[0].id
                : null
              : s.activeDocId
          return {
            documents: remaining,
            activeDocId: newActive,
          }
        })
      },

      setActiveDoc: (id) => {
        set({ activeDocId: id })
        get().addToRecent(id)
      },

      closeDocument: (id) => {
        set((s) => {
          const remaining = s.documents.filter((d) => d.id !== id)
          const newActive =
            s.activeDocId === id
              ? remaining.length > 0
                ? remaining[0].id
                : null
              : s.activeDocId
          return {
            documents: remaining,
            activeDocId: newActive,
          }
        })
      },

      getActiveDoc: () => {
        const { documents, activeDocId } = get()
        return documents.find((d) => d.id === activeDocId) || null
      },

      importDocuments: (docs) => {
        set((s) => ({
          documents: [...docs, ...s.documents],
        }))
      },

      addToRecent: (id) => {
        set((s) => ({
          recentFiles: [id, ...s.recentFiles.filter((f) => f !== id)].slice(0, 10),
        }))
      },
    }),
    {
      name: 'markcraft-documents',
    }
  )
)
