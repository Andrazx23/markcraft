import React, { useState } from 'react'
import { useSettingsStore } from '../../stores/settingsStore'
import { ExportMenu } from '../Export/ExportMenu'

// --- Icon Components ---
function LogoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="18" height="18" rx="3" className="fill-indigo-500" />
      <path
        d="M7 8h6M7 12h10M7 16h4"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function EditorOnlyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 5h8M4 8h6M4 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SplitIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="2" width="5.5" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9.5" y="2" width="5.5" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function PreviewOnlyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 5l2 2-2 2M8 9h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.93 2.93l1.41 1.41M11.66 11.66l1.41 1.41M2.93 13.07l1.41-1.41M11.66 4.34l1.41-1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M13.5 10.5A6 6 0 0 1 5.5 2.5a6 6 0 1 0 8 8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FocusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M2 5V2h3M11 2h3v3M2 11v3h3M11 14h3v-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ExportIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 11v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 1.5v1.2M8 13.3v1.2M1.5 8h1.2M13.3 8h1.2M3.22 3.22l.85.85M11.93 11.93l.85.85M3.22 12.78l.85-.85M11.93 4.07l.85-.85"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SidebarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 2v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function CommandIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3zM5.5 8a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M8 6v1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function Header() {
  const { theme, viewMode, focusMode, sidebarOpen, setTheme, setViewMode, toggleFocusMode, toggleSidebar } = useSettingsStore()
  const [exportOpen, setExportOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const exportRef = React.useRef<HTMLDivElement>(null)
  const settingsRef = React.useRef<HTMLDivElement>(null)

  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  const viewModes: { mode: 'editor' | 'split' | 'preview'; icon: React.ReactNode; label: string }[] = [
    { mode: 'editor', icon: <EditorOnlyIcon />, label: 'Editor Only' },
    { mode: 'split', icon: <SplitIcon />, label: 'Split View' },
    { mode: 'preview', icon: <PreviewOnlyIcon />, label: 'Preview Only' },
  ]

  const nextTheme = isDark ? 'light' : 'dark'

  // Close dropdowns on outside click
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false)
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) setSettingsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header
      className="flex items-center h-10 px-3 gap-1 border-b border-slate-200 dark:border-slate-700/60
        bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm sticky top-0 z-30"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mr-3 select-none">
        <LogoIcon />
        <span className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200">
          MarkCraft
        </span>
      </div>

      {/* View Mode Buttons */}
      <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 rounded-lg p-0.5 gap-0.5">
        {viewModes.map(({ mode, icon, label }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            title={label}
            className={`p-1.5 rounded-md transition-all duration-150
              ${viewMode === mode
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
          >
            {icon}
          </button>
        ))}
      </div>

      <div className="flex-1" />

      {/* Command Palette */}
      <button
        onClick={() => document.dispatchEvent(new CustomEvent('openCommandPalette'))}
        title="Command Palette (Ctrl+P)"
        className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-slate-500 dark:text-slate-400
          hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <CommandIcon />
        <span className="hidden sm:inline">Commands</span>
        <kbd className="hidden sm:inline text-[10px] font-mono px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
          Ctrl+P
        </kbd>
      </button>

      {/* Focus Mode */}
      <button
        onClick={toggleFocusMode}
        title={focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
        className={`p-1.5 rounded-md transition-all duration-150 ${
          focusMode
            ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400'
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <FocusIcon />
      </button>

      {/* Export */}
      <div className="relative" ref={exportRef}>
        <button
          onClick={() => setExportOpen((o) => !o)}
          title="Export"
          className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-xs transition-all duration-150 ${
            exportOpen
              ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ExportIcon />
          <span className="hidden sm:inline">Export</span>
        </button>
        {exportOpen && (
          <ExportMenu onClose={() => setExportOpen(false)} />
        )}
      </div>

      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(nextTheme)}
        title={`Switch to ${nextTheme} mode`}
        className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150"
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
      </button>

      {/* Settings */}
      <div className="relative" ref={settingsRef}>
        <button
          onClick={() => setSettingsOpen((o) => !o)}
          title="Settings"
          className={`p-1.5 rounded-md transition-all duration-150 ${
            settingsOpen
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <SettingsIcon />
        </button>
        {settingsOpen && (
          <SettingsDropdown onClose={() => setSettingsOpen(false)} />
        )}
      </div>

      {/* Sidebar Toggle */}
      <button
        onClick={toggleSidebar}
        title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
        className={`p-1.5 rounded-md transition-all duration-150 ${
          sidebarOpen
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <SidebarIcon />
      </button>
    </header>
  )
}

function SettingsDropdown({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="absolute right-0 top-full mt-1 w-52 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700
        rounded-lg shadow-lg py-1 z-50 animate-fade-in"
      onClick={(e) => {
        e.stopPropagation()
        onClose()
      }}
    >
      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Settings
      </div>
      <SettingsItem label="Font Size" shortcut="Ctrl+-" />
      <SettingsItem label="Tab Size" shortcut="2 spaces" />
      <SettingsItem label="Line Wrap" shortcut="On" />
      <SettingsItem label="Spell Check" shortcut="Off" />
      <SettingsItem label="Auto Save" shortcut="On" />
      <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
      <SettingsItem label="Keyboard Shortcuts" shortcut="Ctrl+/" />
      <SettingsItem label="Preferences" shortcut="," />
    </div>
  )
}

function SettingsItem({ label, shortcut }: { label: string; shortcut: string }) {
  return (
    <div className="flex items-center justify-between px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
      <span className="text-sm text-slate-700 dark:text-slate-200">{label}</span>
      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{shortcut}</span>
    </div>
  )
}
