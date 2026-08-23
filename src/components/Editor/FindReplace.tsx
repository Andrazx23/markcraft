import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useSettingsStore } from '../../stores/settingsStore'
import { findNext, findPrevious, replaceNext, replaceAll } from '@codemirror/search'
import type { SearchQuery } from '@codemirror/search'
import type { EditorView } from '@codemirror/view'

interface FindReplaceProps {
  view?: any
  onClose: () => void
}

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)

const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const PrevIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15"/>
  </svg>
)

const NextIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)

const ReplaceIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 14 4 9l5-5"/>
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>
  </svg>
)

const ReplaceAllIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 14 4 9l5-5"/>
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>
    <path d="M15 10l5 5-5 5"/>
    <path d="M20 15H9.5a5.5 5.5 0 0 1 0-11H13"/>
  </svg>
)

export const FindReplace: React.FC<FindReplaceProps> = ({ view, onClose }) => {
  const theme = useSettingsStore((s) => s.theme)
  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  const [query, setQuery] = useState('')
  const [replace, setReplace] = useState('')
  const [matches, setMatches] = useState(0)
  const [currentMatch, setCurrentMatch] = useState(0)
  const queryInputRef = useRef<HTMLInputElement>(null)
  const replaceInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    queryInputRef.current?.focus()
  }, [])

  const updateMatches = useCallback(() => {
    if (!view || !query) {
      setMatches(0)
      setCurrentMatch(0)
      return
    }
    const sel = view.state.selection.main
    const doc = view.state.doc
    let count = 0
    let index = 0
    let found = false

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(doc as any).iterLines((line: any) => {
      const rx = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      let match
      const lineText = line.text
      while ((match = rx.exec(lineText)) !== null) {
        const absPos = line.from + match.index
        count++
        if (!found && absPos + match[0].length <= sel.from) {
          index = count
          found = true
        }
        if (!found && absPos > sel.from) {
          index = count
          found = true
        }
      }
    })

    if (!found && count > 0) index = 1

    setMatches(count)
    setCurrentMatch(count > 0 ? index : 0)
  }, [view, query])

  useEffect(() => {
    const timer = setTimeout(updateMatches, 150)
    return () => clearTimeout(timer)
  }, [updateMatches])

  const handleFindNext = useCallback(() => {
    if (!view || !query) return
    try {
      const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      const doc = view.state.doc
      const currentPos = view.state.selection.main.from
      const text = doc.toString()
      let pos = text.substring(currentPos).search(re)
      if (pos !== -1) {
        const absPos = currentPos + pos
        const matchText = text.substring(absPos, absPos + query.length)
        view.dispatch({
          selection: { anchor: absPos, head: absPos + matchText.length },
          scrollIntoView: true,
        })
      } else {
        const first = text.substring(0, currentPos).search(re)
        if (first !== -1) {
          const matchText = text.substring(first, first + query.length)
          view.dispatch({
            selection: { anchor: first, head: first + matchText.length },
            scrollIntoView: true,
          })
        }
      }
    } catch {
      // invalid regex, ignore
    }
    updateMatches()
  }, [view, query, updateMatches])

  const handleFindPrev = useCallback(() => {
    if (!view || !query) return
    try {
      const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      const doc = view.state.doc
      const text = doc.toString()
      const matches: { pos: number; len: number }[] = []
      let match
      const globalRe = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      while ((match = globalRe.exec(text)) !== null) {
        matches.push({ pos: match.index, len: match[0].length })
      }
      const currentPos = view.state.selection.main.from
      for (let i = matches.length - 1; i >= 0; i--) {
        if (matches[i].pos + matches[i].len < currentPos) {
          view.dispatch({
            selection: { anchor: matches[i].pos, head: matches[i].pos + matches[i].len },
            scrollIntoView: true,
          })
          updateMatches()
          return
        }
      }
      if (matches.length > 0) {
        const last = matches[matches.length - 1]
        view.dispatch({
          selection: { anchor: last.pos, head: last.pos + last.len },
          scrollIntoView: true,
        })
      }
    } catch {
      // invalid regex, ignore
    }
    updateMatches()
  }, [view, query, updateMatches])

  const handleReplace = useCallback(() => {
    if (!view || !query) return
    const sel = view.state.selection.main
    if (sel.from === sel.to) {
      handleFindNext()
      return
    }
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert: replace },
    })
    updateMatches()
  }, [view, query, replace, handleFindNext, updateMatches])

  const handleReplaceAll = useCallback(() => {
    if (!view || !query) return
    try {
      const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      const doc = view.state.doc
      const text = doc.toString()
      const newText = text.replace(re, replace)
      view.dispatch({
        changes: { from: 0, to: doc.length, insert: newText },
      })
      updateMatches()
    } catch {
      // invalid regex, ignore
    }
  }, [view, query, replace, updateMatches])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'Enter') {
      if (e.shiftKey) {
        handleFindPrev()
      } else {
        handleFindNext()
      }
    }
  }, [onClose, handleFindNext, handleFindPrev])

  const inputBase = `w-full px-2.5 py-1.5 text-sm rounded transition-colors duration-150 focus:outline-none focus:ring-1 ${
    isDark
      ? 'bg-gray-800 border border-gray-600 text-gray-200 placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500'
      : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500'
  }`

  const btnBase = `flex items-center gap-1 px-2 py-1.5 text-xs rounded transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:ring-offset-1 ${
    isDark
      ? 'text-gray-300 hover:bg-gray-700 active:bg-gray-600'
      : 'text-gray-600 hover:bg-gray-200 active:bg-gray-300'
  }`

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 border-b animate-slide-in ${
        isDark
          ? 'bg-gray-800/95 border-gray-700/60'
          : 'bg-white/95 border-gray-200/80'
      }`}
      onKeyDown={handleKeyDown}
    >
      {/* Find input */}
      <div className="relative flex items-center flex-1 min-w-0 max-w-[240px]">
        <span className={`absolute left-2.5 pointer-events-none ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          <SearchIcon />
        </span>
        <input
          ref={queryInputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find"
          className={`${inputBase} pl-8`}
          aria-label="Find text"
        />
        {matches > 0 && (
          <span className={`absolute right-2 text-xs pointer-events-none ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            {currentMatch}/{matches}
          </span>
        )}
      </div>

      {/* Navigation buttons */}
      <button
        className={btnBase}
        onClick={handleFindPrev}
        title="Previous match (Shift+Enter)"
        aria-label="Previous match"
      >
        <PrevIcon />
      </button>
      <button
        className={btnBase}
        onClick={handleFindNext}
        title="Next match (Enter)"
        aria-label="Next match"
      >
        <NextIcon />
      </button>

      {/* Separator */}
      <div className={`w-px h-5 ${isDark ? 'bg-gray-600' : 'bg-gray-300'}`} />

      {/* Replace input */}
      <div className="relative flex items-center flex-1 min-w-0 max-w-[200px]">
        <input
          ref={replaceInputRef}
          type="text"
          value={replace}
          onChange={(e) => setReplace(e.target.value)}
          placeholder="Replace"
          className={inputBase}
          aria-label="Replace text"
        />
      </div>

      {/* Replace buttons */}
      <button
        className={btnBase}
        onClick={handleReplace}
        title="Replace"
        aria-label="Replace"
      >
        <ReplaceIcon />
        <span className="hidden sm:inline">Replace</span>
      </button>
      <button
        className={btnBase}
        onClick={handleReplaceAll}
        title="Replace all"
        aria-label="Replace all"
      >
        <ReplaceAllIcon />
        <span className="hidden sm:inline">All</span>
      </button>

      {/* Separator */}
      <div className={`w-px h-5 ${isDark ? 'bg-gray-600' : 'bg-gray-300'}`} />

      {/* Close button */}
      <button
        className={`flex items-center justify-center w-7 h-7 rounded transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:ring-offset-1 ${
          isDark
            ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
            : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200'
        }`}
        onClick={onClose}
        title="Close (Escape)"
        aria-label="Close find and replace"
      >
        <CloseIcon />
      </button>
    </div>
  )
}
