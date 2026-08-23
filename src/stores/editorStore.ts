import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { EditorSettings } from '../types/editor'

interface EditorStore extends EditorSettings {
  findOpen: boolean
  replaceOpen: boolean

  setFontSize: (size: number) => void
  setTabSize: (size: number) => void
  setLineWrap: (wrap: boolean) => void
  setSpellCheck: (check: boolean) => void
  setAutoSave: (save: boolean) => void
  setAutoSaveInterval: (interval: number) => void
  setVimMode: (vim: boolean) => void
  setShowLineNumbers: (show: boolean) => void
  setShowInvisibles: (show: boolean) => void
  openFind: () => void
  closeFind: () => void
  toggleFind: () => void
  openReplace: () => void
  closeReplace: () => void
}

export const useEditorStore = create<EditorStore>()(
  persist(
    (set) => ({
      fontSize: 14,
      tabSize: 2,
      lineWrap: true,
      spellCheck: false,
      autoSave: true,
      autoSaveInterval: 30000,
      vimMode: false,
      showLineNumbers: true,
      showInvisibles: false,
      findOpen: false,
      replaceOpen: false,

      setFontSize: (size) => set({ fontSize: size }),
      setTabSize: (size) => set({ tabSize: size }),
      setLineWrap: (wrap) => set({ lineWrap: wrap }),
      setSpellCheck: (check) => set({ spellCheck: check }),
      setAutoSave: (save) => set({ autoSave: save }),
      setAutoSaveInterval: (interval) => set({ autoSaveInterval: interval }),
      setVimMode: (vim) => set({ vimMode: vim }),
      setShowLineNumbers: (show) => set({ showLineNumbers: show }),
      setShowInvisibles: (show) => set({ showInvisibles: show }),
      openFind: () => set({ findOpen: true }),
      closeFind: () => set({ findOpen: false, replaceOpen: false }),
      toggleFind: () => set((s) => ({ findOpen: !s.findOpen, replaceOpen: false })),
      openReplace: () => set({ findOpen: true, replaceOpen: true }),
      closeReplace: () => set({ replaceOpen: false }),
    }),
    {
      name: 'markcraft-editor',
      partialize: (s) => ({
        fontSize: s.fontSize,
        tabSize: s.tabSize,
        lineWrap: s.lineWrap,
        spellCheck: s.spellCheck,
        autoSave: s.autoSave,
        autoSaveInterval: s.autoSaveInterval,
        vimMode: s.vimMode,
        showLineNumbers: s.showLineNumbers,
        showInvisibles: s.showInvisibles,
      }),
    }
  )
)
