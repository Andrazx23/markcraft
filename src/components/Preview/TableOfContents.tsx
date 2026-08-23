import React, { useMemo, useState, useEffect, useRef } from 'react'

interface HeadingItem {
  level: number
  text: string
  id: string
  children: HeadingItem[]
}

function extractHeadings(content: string): HeadingItem[] {
  const lines = content.split('\n')
  const headings: HeadingItem[] = []
  const headingStack: HeadingItem[] = []

  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.+)$/)
    if (!match) continue

    const level = match[1].length
    let text = match[2].trim()

    // Remove markdown syntax like **bold**, *italic*, `code`, [link](url)
    text = text
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/__(.+?)__/g, '$1')
      .replace(/_(.+?)_/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1')
      .replace(/<(.+?)>/g, '$1')

    // Generate ID from text (mirrors rehype-slug behavior)
    const id = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')

    const heading: HeadingItem = {
      level,
      text,
      id,
      children: [],
    }

    // Pop stack to find correct parent
    while (headingStack.length > 0 && headingStack[headingStack.length - 1].level >= level) {
      headingStack.pop()
    }

    if (headingStack.length === 0) {
      headings.push(heading)
    } else {
      headingStack[headingStack.length - 1].children.push(heading)
    }

    headingStack.push(heading)
  }

  return headings
}

interface TableOfContentsProps {
  content: string
  className?: string
}

const TableOfContents: React.FC<TableOfContentsProps> = ({ content, className = '' }) => {
  const headings = useMemo(() => extractHeadings(content), [content])
  const [activeId, setActiveId] = useState<string>('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const observerRef = useRef<IntersectionObserver | null>(null)

  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect()
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length > 0) {
          // Pick the topmost visible heading
          const topmost = visible.reduce((prev, curr) =>
            prev.boundingClientRect.top < curr.boundingClientRect.top ? prev : curr
          )
          setActiveId(topmost.target.id)
        }
      },
      {
        rootMargin: '-80px 0px -60% 0px',
        threshold: 0,
      }
    )

    const headingElements = document.querySelectorAll('.markdown-preview h1, .markdown-preview h2, .markdown-preview h3, .markdown-preview h4, .markdown-preview h5, .markdown-preview h6')
    headingElements.forEach((el) => {
      observerRef.current?.observe(el)
    })

    return () => {
      observerRef.current?.disconnect()
    }
  }, [content])

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveId(id)
    }
  }

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const renderHeadings = (items: HeadingItem[], depth = 0): React.ReactNode => {
    return items.map((heading) => {
      const hasChildren = heading.children.length > 0
      const isCollapsed = collapsed[heading.id]

      return (
        <li key={heading.id} className="toc-item">
          <div className="toc-heading-row">
            {hasChildren && (
              <button
                className="toc-collapse-btn"
                onClick={() => toggleCollapse(heading.id)}
                aria-label={isCollapsed ? 'Expand' : 'Collapse'}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  style={{
                    transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  <path
                    d="M3 4.5L6 7.5L9 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
            <button
              className={`toc-link ${activeId === heading.id ? 'active' : ''}`}
              style={{ paddingLeft: hasChildren ? '4px' : '20px' }}
              onClick={() => scrollToHeading(heading.id)}
            >
              <span className={`toc-indicator toc-indicator-${heading.level}`} />
              <span className="toc-text">{heading.text}</span>
            </button>
          </div>
          {hasChildren && !isCollapsed && (
            <ul className="toc-sub-list">{renderHeadings(heading.children, depth + 1)}</ul>
          )}
        </li>
      )
    })
  }

  if (headings.length === 0) {
    return (
      <div className={`toc-container ${className}`}>
        <div className="toc-header">
          <span className="toc-title">Table of Contents</span>
        </div>
        <p className="toc-empty">No headings found</p>
      </div>
    )
  }

  return (
    <div className={`toc-container ${className}`}>
      <div className="toc-header">
        <span className="toc-title">Table of Contents</span>
        <button
          className="toc-collapse-all-btn"
          onClick={() =>
            setCollapsed((prev) => {
              const allCollapsed = headings.every((h) => prev[h.id])
              if (allCollapsed) {
                return {}
              } else {
                return Object.fromEntries(headings.map((h) => [h.id, true]))
              }
            })
          }
          aria-label="Collapse all"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M3 5L7 9L11 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <nav className="toc-nav" aria-label="Table of contents">
        <ul className="toc-list">{renderHeadings(headings)}</ul>
      </nav>
    </div>
  )
}

export default TableOfContents
