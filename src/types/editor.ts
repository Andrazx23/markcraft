export interface Document {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
  isSaved: boolean
}

export interface EditorSettings {
  fontSize: number
  tabSize: number
  lineWrap: boolean
  spellCheck: boolean
  autoSave: boolean
  autoSaveInterval: number
  vimMode: boolean
  showLineNumbers: boolean
  showInvisibles: boolean
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'auto'
  viewMode: 'split' | 'editor' | 'preview'
  splitRatio: number
  focusMode: boolean
  sidebarOpen: boolean
  sidebarTab: 'files' | 'outline' | 'cheatsheet'
  customCSS: string
}

export type ExportFormat = 'pdf' | 'html' | 'docx' | 'md'

export interface Command {
  id: string
  label: string
  shortcut?: string
  icon?: string
  action: () => void
  category: string
}
