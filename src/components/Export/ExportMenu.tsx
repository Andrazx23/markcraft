import React, { useState } from 'react'
import { exportToPdf } from './exportPdf'
import { exportToHtml } from './exportHtml'
import { exportToDocx } from './exportDocx'
import { exportToMd } from './exportMd'

interface ExportMenuProps {
  onClose: () => void
  content?: string
  htmlContent?: string
  title?: string
}

// --- Icons ---
function PdfIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="1" width="9" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 1v3.5H12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M4 7h5M4 9.5h3M4 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function HtmlIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="3" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 6l-2 2 2 2M12 6l2 2-2 2M8 8l-2-2v4l2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DocxIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="1" width="9" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 1v3.5H12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5 7.5l2-1.5 2 1.5v4l-2-1-2 1v-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

function MdIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 6v4M7 6v4M11 6v4M3 8l1.5-2h3L9 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function RtfIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 6h6M5 8h6M5 10h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

interface ExportOption {
  id: string
  label: string
  icon: React.ReactNode
  format: string
}

const exportOptions: ExportOption[] = [
  { id: 'pdf', label: 'PDF Document', icon: <PdfIcon />, format: 'pdf' },
  { id: 'html', label: 'HTML File', icon: <HtmlIcon />, format: 'html' },
  { id: 'docx', label: 'Word Document', icon: <DocxIcon />, format: 'docx' },
  { id: 'md', label: 'Markdown', icon: <MdIcon />, format: 'md' },
]

export function ExportMenu({ onClose, content, htmlContent, title }: ExportMenuProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const docTitle = title || 'Untitled'

  const handleExport = async (format: string) => {
    setLoading(format)
    try {
      switch (format) {
        case 'pdf':
          if (htmlContent) {
            await exportToPdf(htmlContent, docTitle)
          }
          break
        case 'html':
          if (htmlContent) {
            exportToHtml(htmlContent, docTitle, docTitle)
          }
          break
        case 'docx':
          if (htmlContent) {
            await exportToDocx(htmlContent, docTitle, docTitle)
          }
          break
        case 'md':
          if (content) {
            exportToMd(content, docTitle)
          }
          break
      }
      onClose()
    } catch (err) {
      console.error(`Export to ${format} failed:`, err)
    } finally {
      setLoading(null)
    }
  }

  const handleCopyHtml = async () => {
    if (!htmlContent) return
    try {
      await navigator.clipboard.writeText(htmlContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const textarea = document.createElement('textarea')
      textarea.value = htmlContent
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleCopyRichText = async () => {
    if (!htmlContent) return
    try {
      const blob = new Blob([htmlContent], { type: 'text/html' })
      const item = new ClipboardItem({ 'text/html': blob })
      await navigator.clipboard.write([item])
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      handleCopyHtml()
    }
  }

  return (
    <div
      className="absolute right-0 top-full mt-1 w-52 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700
        rounded-lg shadow-lg py-1 z-50 animate-fade-in"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Export As
      </div>

      {exportOptions.map((option) => (
        <button
          key={option.id}
          onClick={() => handleExport(option.format)}
          disabled={loading !== null}
          className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 dark:text-slate-200
            hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="text-slate-500 dark:text-slate-400 w-4 flex-shrink-0">
            {loading === option.format ? (
              <svg width="14" height="14" viewBox="0 0 14 14" className="animate-spin">
                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="20" strokeDashoffset="5" />
              </svg>
            ) : (
              option.icon
            )}
          </span>
          {option.label}
        </button>
      ))}

      <div className="border-t border-slate-100 dark:border-slate-700 my-1" />

      <button
        onClick={handleCopyHtml}
        className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 dark:text-slate-200
          hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
      >
        <span className="text-slate-500 dark:text-slate-400 w-4 flex-shrink-0">
          <CopyIcon />
        </span>
        {copied ? 'Copied!' : 'Copy HTML'}
      </button>

      <button
        onClick={handleCopyRichText}
        className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 dark:text-slate-200
          hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
      >
        <span className="text-slate-500 dark:text-slate-400 w-4 flex-shrink-0">
          <RtfIcon />
        </span>
        Copy as Rich Text
      </button>
    </div>
  )
}
