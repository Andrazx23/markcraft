import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useSettingsStore } from '../../stores/settingsStore'

export type ToolbarAction =
  | 'bold'
  | 'italic'
  | 'strikethrough'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'link'
  | 'image'
  | 'code'
  | 'codeblock'
  | 'table'
  | 'ul'
  | 'ol'
  | 'blockquote'
  | 'hr'

interface ToolbarProps {
  onAction: (action: ToolbarAction) => void
}

interface ToolDef {
  action: ToolbarAction
  label: string
  shortcut: string
  icon: React.ReactNode
}

const BoldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>
    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>
  </svg>
)

const ItalicIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="4" x2="10" y2="4"/>
    <line x1="14" y1="20" x2="5" y2="20"/>
    <line x1="15" y1="4" x2="9" y2="20"/>
  </svg>
)

const StrikethroughIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="12" x2="20" y2="12"/>
    <path d="M17.5 7.5C17.5 7.5 16.5 5 12 5C8 5 6.5 7.5 6.5 9C6.5 10.5 8 11.5 12 12"/>
    <path d="M6.5 16.5C6.5 16.5 7.5 19 12 19C16 19 17.5 16.5 17.5 15C17.5 13.5 16 12.5 12 12"/>
  </svg>
)

const HeadingIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12h8"/>
    <path d="M4 6v12"/>
    <path d="M12 6v12"/>
    <path d="M17 12l3-2v8"/>
  </svg>
)

const LinkIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
)

const ImageIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
)

const CodeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6"/>
    <polyline points="8 6 2 12 8 18"/>
  </svg>
)

const CodeBlockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="18" rx="2"/>
    <path d="M8 10l-3 3 3 3"/>
    <path d="M16 10l3 3-3 3"/>
    <line x1="12" y1="8" x2="12" y2="16"/>
  </svg>
)

const TableIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <path d="M3 9h18"/>
    <path d="M3 15h18"/>
    <path d="M9 3v18"/>
    <path d="M15 3v18"/>
  </svg>
)

const ULIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/>
    <line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <circle cx="3" cy="6" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="3" cy="12" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="3" cy="18" r="1.5" fill="currentColor" stroke="none"/>
  </svg>
)

const OLIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="10" y1="6" x2="21" y2="6"/>
    <line x1="10" y1="12" x2="21" y2="12"/>
    <line x1="10" y1="18" x2="21" y2="18"/>
    <path d="M4 6h1v4"/>
    <path d="M4 10h2"/>
    <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>
  </svg>
)

const BlockquoteIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/>
    <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>
  </svg>
)

const HRIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="12" x2="21" y2="12"/>
  </svg>
)

const ChevronDownIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)

const tools: ToolDef[] = [
  { action: 'bold', label: 'Bold', shortcut: 'Ctrl+B', icon: <BoldIcon /> },
  { action: 'italic', label: 'Italic', shortcut: 'Ctrl+I', icon: <ItalicIcon /> },
  { action: 'strikethrough', label: 'Strikethrough', shortcut: 'Ctrl+Shift+S', icon: <StrikethroughIcon /> },
  { action: 'h1', label: 'Heading 1', shortcut: 'Ctrl+1', icon: <span className="font-bold text-xs">H1</span> },
  { action: 'h2', label: 'Heading 2', shortcut: 'Ctrl+2', icon: <span className="font-bold text-xs">H2</span> },
  { action: 'h3', label: 'Heading 3', shortcut: 'Ctrl+3', icon: <span className="font-bold text-xs">H3</span> },
  { action: 'link', label: 'Link', shortcut: 'Ctrl+K', icon: <LinkIcon /> },
  { action: 'image', label: 'Image', shortcut: 'Ctrl+Shift+I', icon: <ImageIcon /> },
  { action: 'code', label: 'Inline Code', shortcut: 'Ctrl+`', icon: <CodeIcon /> },
  { action: 'codeblock', label: 'Code Block', shortcut: 'Ctrl+Shift+K', icon: <CodeBlockIcon /> },
  { action: 'table', label: 'Table', shortcut: 'Ctrl+Shift+T', icon: <TableIcon /> },
  { action: 'ul', label: 'Bullet List', shortcut: 'Ctrl+Shift+U', icon: <ULIcon /> },
  { action: 'ol', label: 'Numbered List', shortcut: 'Ctrl+Shift+O', icon: <OLIcon /> },
  { action: 'blockquote', label: 'Blockquote', shortcut: 'Ctrl+Shift+Q', icon: <BlockquoteIcon /> },
  { action: 'hr', label: 'Horizontal Rule', shortcut: 'Ctrl+Shift+H', icon: <HRIcon /> },
]

export const Toolbar: React.FC<ToolbarProps> = ({ onAction }) => {
  const theme = useSettingsStore((s) => s.theme)
  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  const [headingOpen, setHeadingOpen] = useState(false)
  const headingRef = useRef<HTMLDivElement>(null)

  const handleHeadingSelect = useCallback((action: ToolbarAction) => {
    onAction(action)
    setHeadingOpen(false)
  }, [onAction])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (headingRef.current && !headingRef.current.contains(e.target as Node)) {
        setHeadingOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const btnBase = `flex items-center justify-center transition-colors duration-150 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${
    isDark
      ? 'text-gray-300 hover:text-gray-100 hover:bg-gray-700/50 active:bg-gray-600/50'
      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 active:bg-gray-300/60'
  }`

  return (
    <div
      className={`flex items-center gap-0.5 px-2 py-1.5 border-b overflow-x-auto scrollbar-hide ${
        isDark
          ? 'bg-gray-900/80 border-gray-700/60'
          : 'bg-gray-50 border-gray-200/80'
      }`}
      role="toolbar"
      aria-label="Markdown formatting toolbar"
    >
      {tools.map((tool, idx) => {
        if (tool.action === 'h1' || tool.action === 'h2' || tool.action === 'h3') {
          if (tool.action !== 'h1') return null
          return (
            <div key="heading" className="relative" ref={headingRef}>
              <button
                className={`${btnBase} w-8 h-8`}
                onClick={() => setHeadingOpen((v) => !v)}
                title={`Heading (dropdown)`}
                aria-haspopup="listbox"
                aria-expanded={headingOpen}
              >
                <HeadingIcon />
                <ChevronDownIcon />
              </button>
              {headingOpen && (
                <div
                  className={`absolute top-full left-0 mt-1 py-1 rounded-md shadow-lg border z-50 min-w-[120px] animate-fade-in ${
                    isDark ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200'
                  }`}
                  role="listbox"
                >
                  {(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as ToolbarAction[]).map((level, i) => (
                    <button
                      key={level}
                      className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${
                        isDark
                          ? 'text-gray-300 hover:bg-gray-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      onClick={() => handleHeadingSelect(level)}
                      role="option"
                    >
                      <span className={`font-bold mr-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                        H{i + 1}
                      </span>
                      <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                        {['Heading 1', 'Heading 2', 'Heading 3', 'Heading 4', 'Heading 5', 'Heading 6'][i]}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        }

        return (
          <ToolbarButton
            key={tool.action}
            tool={tool}
            onClick={() => onAction(tool.action)}
            isDark={isDark}
          />
        )
      })}
    </div>
  )
}

interface ToolbarButtonProps {
  tool: ToolDef
  onClick: () => void
  isDark: boolean
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({ tool, onClick, isDark }) => {
  const [showTip, setShowTip] = useState(false)
  const tipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (tipRef.current && !tipRef.current.parentElement?.contains(e.target as Node)) {
        setShowTip(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative">
      <button
        className={`flex items-center justify-center w-8 h-8 rounded transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${
          isDark
            ? 'text-gray-300 hover:text-gray-100 hover:bg-gray-700/50 active:bg-gray-600/50'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 active:bg-gray-300/60'
        }`}
        onClick={onClick}
        onMouseEnter={() => setShowTip(true)}
        onMouseLeave={() => setShowTip(false)}
        title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ''}`}
        aria-label={tool.label}
      >
        {tool.icon}
      </button>
      {showTip && (
        <div
          ref={tipRef}
          className={`absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-1 rounded text-xs whitespace-nowrap shadow-lg border z-50 animate-fade-in pointer-events-none ${
            isDark ? 'bg-gray-800 text-gray-200 border-gray-600' : 'bg-gray-900 text-white border-gray-700'
          }`}
        >
          <span className="font-medium">{tool.label}</span>
          {tool.shortcut && (
            <span className={`ml-2 ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>
              {tool.shortcut}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
