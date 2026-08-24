import React, { useRef, useEffect, useCallback } from 'react'
import type { Document } from '../../types/editor'
import { useSettingsStore } from '../../stores/settingsStore'

interface EditorTabsProps {
  documents: Document[]
  activeDocId: string | null
  onSelect: (id: string) => void
  onClose: (id: string) => void
  onNew: () => void
}

const CloseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

const DocIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
)

export const EditorTabs: React.FC<EditorTabsProps> = ({
  documents,
  activeDocId,
  onSelect,
  onClose,
  onNew,
}) => {
  const theme = useSettingsStore((s) => s.theme)
  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLDivElement>(null)

  const scrollToActive = useCallback(() => {
    if (activeRef.current && scrollRef.current) {
      const container = scrollRef.current
      const tab = activeRef.current
      const containerRect = container.getBoundingClientRect()
      const tabRect = tab.getBoundingClientRect()
      if (tabRect.left < containerRect.left || tabRect.right > containerRect.right) {
        tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
      }
    }
  }, [])

  useEffect(() => {
    scrollToActive()
  }, [activeDocId, scrollToActive])

  const handleMiddleClick = useCallback((e: React.MouseEvent, id: string) => {
    if (e.button === 1) {
      e.preventDefault()
      onClose(id)
    }
  }, [onClose])

  const handleClose = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    onClose(id)
  }, [onClose])

  return (
    <div
      className={`flex items-center border-b overflow-hidden ${
        isDark
          ? 'bg-gray-900/80 border-gray-700/60'
          : 'bg-gray-100/80 border-gray-200/80'
      }`}
    >
      <div
        ref={scrollRef}
        className="flex items-center flex-1 overflow-x-auto scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {documents.map((doc) => {
          const isActive = doc.id === activeDocId
          const isUnsaved = !doc.isSaved

          return (
            <div
              key={doc.id}
              ref={isActive ? activeRef as React.RefObject<HTMLDivElement> : undefined}
              role="tab"
              tabIndex={0}
              aria-selected={isActive}
              className={`group flex items-center gap-1.5 px-3 py-2 text-sm whitespace-nowrap border-r transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-inset ${
                isActive
                  ? isDark
                    ? 'bg-gray-800/80 text-gray-100 border-gray-700/60'
                    : 'bg-white/90 text-gray-900 border-gray-200/80'
                  : isDark
                    ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40 border-transparent cursor-pointer'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 border-transparent cursor-pointer'
              }`}
              onClick={() => onSelect(doc.id)}
              onMouseDown={(e) => handleMiddleClick(e as unknown as React.MouseEvent, doc.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect(doc.id) }}
              title={doc.title || 'Untitled'}
            >
              <span className={isDark ? 'text-gray-400' : 'text-gray-400'}>
                <DocIcon />
              </span>
              <span className={`max-w-[120px] overflow-hidden text-ellipsis ${
                isActive
                  ? isDark ? 'text-gray-100' : 'text-gray-900'
                  : ''
              }`}>
                {doc.title || 'Untitled'}
              </span>
              {isUnsaved && (
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    isActive
                      ? 'bg-indigo-400'
                      : isDark ? 'bg-gray-500' : 'bg-gray-400'
                  }`}
                  title="Unsaved changes"
                />
              )}
              <button
                className={`ml-0.5 p-0.5 rounded transition-opacity duration-150 focus:outline-none ${
                  isDark
                    ? 'text-gray-500 hover:text-gray-300 hover:bg-gray-600/50'
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200/60'
                } opacity-0 group-hover:opacity-100 focus:opacity-100 ${isActive ? 'md:opacity-100' : ''}`}
                onClick={(e) => handleClose(e, doc.id)}
                title="Close tab"
                aria-label={`Close ${doc.title || 'Untitled'}`}
              >
                <CloseIcon />
              </button>
            </div>
          )
        })}
      </div>

      <button
        className={`flex-shrink-0 flex items-center justify-center w-9 h-9 transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-inset ${
          isDark
            ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/60'
        }`}
        onClick={onNew}
        title="New document (Ctrl+N)"
        aria-label="New document"
      >
        <PlusIcon />
      </button>
    </div>
  )
}
