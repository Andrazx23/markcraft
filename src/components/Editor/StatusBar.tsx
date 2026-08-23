import React, { useEffect, useState } from 'react'
import { useWordCount } from '../../hooks/useWordCount'
import { useSettingsStore } from '../../stores/settingsStore'

export interface CursorPosition {
  line: number
  column: number
}

interface StatusBarProps {
  text: string
  cursorPosition?: CursorPosition
  autoSaveStatus?: 'idle' | 'saving' | 'saved' | 'error'
  markdownMode?: string
}

export const StatusBar: React.FC<StatusBarProps> = ({
  text,
  cursorPosition,
  autoSaveStatus = 'idle',
  markdownMode = 'Markdown',
}) => {
  const theme = useSettingsStore((s) => s.theme)
  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const counts = useWordCount(text)

  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const autoSaveLabel = (() => {
    switch (autoSaveStatus) {
      case 'saving': return 'Saving...'
      case 'saved': return 'Saved'
      case 'error': return 'Save failed'
      default: return ''
    }
  })()

  const autoSaveColor = (() => {
    switch (autoSaveStatus) {
      case 'saving': return isDark ? 'text-yellow-400' : 'text-yellow-600'
      case 'saved': return isDark ? 'text-green-400' : 'text-green-600'
      case 'error': return isDark ? 'text-red-400' : 'text-red-500'
      default: return isDark ? 'text-gray-500' : 'text-gray-400'
    }
  })()

  return (
    <div
      className={`flex items-center justify-between px-4 py-1 text-xs border-t select-none ${
        isDark
          ? 'bg-gray-900/90 border-gray-700/60 text-gray-400'
          : 'bg-gray-50/90 border-gray-200/80 text-gray-500'
      }`}
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      <div className="flex items-center gap-4">
        <span title="Word count">
          <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>Words:</span>{' '}
          <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{counts.words.toLocaleString()}</span>
        </span>
        <span title="Character count">
          <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>Chars:</span>{' '}
          <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{counts.chars.toLocaleString()}</span>
        </span>
        <span title="Line count">
          <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>Lines:</span>{' '}
          <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{counts.lines.toLocaleString()}</span>
        </span>
        <span title="Estimated reading time">
          <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>Read:</span>{' '}
          <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>
            {counts.readingTime} min{counts.readingTime !== 1 ? 's' : ''}
          </span>
        </span>
      </div>

      <div className="flex items-center gap-4">
        {autoSaveStatus !== 'idle' && (
          <span className={`flex items-center gap-1.5 ${autoSaveColor}`}>
            {autoSaveStatus === 'saving' && <SavingSpinner isDark={isDark} />}
            {autoSaveStatus === 'saved' && <SavedIcon isDark={isDark} />}
            {autoSaveStatus === 'error' && <ErrorIcon isDark={isDark} />}
            <span>{autoSaveLabel}</span>
          </span>
        )}
        <span
          className={`px-1.5 py-0.5 rounded text-xs font-medium ${
            isDark ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
          }`}
        >
          {markdownMode}
        </span>
        {cursorPosition && (
          <span title="Cursor position">
            Ln {cursorPosition.line}, Col {cursorPosition.column}
          </span>
        )}
        <span title="Current time">{timeString}</span>
      </div>
    </div>
  )
}

const SavingSpinner: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="animate-spin">
    <circle
      cx="12" cy="12" r="10"
      stroke={isDark ? '#6b7280' : '#9ca3af'}
      strokeWidth="3"
      strokeDasharray="40 20"
      strokeLinecap="round"
    />
  </svg>
)

const SavedIcon: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const ErrorIcon: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
