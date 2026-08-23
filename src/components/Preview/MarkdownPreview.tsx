import React, { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import 'katex/dist/katex.min.css'
import 'highlight.js/styles/github.css'
import mermaid from 'mermaid'
import '../../styles/preview-light.css'
import '../../styles/preview-dark.css'

interface MarkdownPreviewProps {
  content: string
  className?: string
}

const mermaidInitialized = { current: false }

function initializeMermaid() {
  if (mermaidInitialized.current) return
  mermaid.initialize({
    startOnLoad: false,
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
    securityLevel: 'loose',
  })
  mermaidInitialized.current = true
}

const MarkdownPreview = React.forwardRef<HTMLDivElement, MarkdownPreviewProps>(
  ({ content, className = '' }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const combinedRef = (el: HTMLDivElement | null) => {
      ;(containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el
      if (typeof ref === 'function') {
        ref(el)
      } else if (ref) {
        ref.current = el
      }
    }

    useEffect(() => {
      initializeMermaid()
    }, [])

    useEffect(() => {
      if (!containerRef.current) return

      const runMermaid = async () => {
        const elements = containerRef.current!.querySelectorAll<HTMLElement>('pre[data-language="mermaid"]')
        if (elements.length === 0) return

        for (const el of elements) {
          const codeEl = el.querySelector('code')
          if (!codeEl) continue

          const existing = el.querySelector('.mermaid')
          if (existing) existing.remove()

          const mermaidDiv = document.createElement('div')
          mermaidDiv.className = 'mermaid'
          mermaidDiv.textContent = codeEl.textContent || ''
          el.appendChild(mermaidDiv)
          codeEl.style.display = 'none'
        }

        const mermaidElements = containerRef.current!.querySelectorAll<HTMLElement>('.mermaid')
        if (mermaidElements.length > 0) {
          try {
            const { svg } = await mermaid.render('mermaid-svg', mermaidElements[0].textContent || '')
            if (mermaidElements[0].parentElement) {
              const wrapper = document.createElement('div')
              wrapper.className = 'mermaid-svg-wrapper'
              wrapper.innerHTML = svg
              mermaidElements[0].replaceWith(wrapper)
            }
          } catch {
            // silently handle mermaid errors
          }
        }
      }

      runMermaid()
    }, [content])

    const customComponents: Record<string, React.ComponentType<any>> = {
      code: ({ className: codeClassName, children, ...props }) => {
        const match = /language-(\w+)/.exec(codeClassName || '')
        const language = match ? match[1] : ''

        if (language === 'mermaid') {
          return (
            <pre data-language="mermaid" {...props}>
              <code className={codeClassName}>{children}</code>
            </pre>
          )
        }

        return (
          <code className={codeClassName} {...props}>
            {children}
          </code>
        )
      },
      h1: ({ children, id, ...props }) => <h1 id={id} {...props}>{children}</h1>,
      h2: ({ children, id, ...props }) => <h2 id={id} {...props}>{children}</h2>,
      h3: ({ children, id, ...props }: any) => <h3 id={id} {...props}>{children}</h3>,
      h4: ({ children, id, ...props }: any) => <h4 id={id} {...props}>{children}</h4>,
      h5: ({ children, id, ...props }: any) => <h5 id={id} {...props}>{children}</h5>,
      h6: ({ children, id, ...props }: any) => <h6 id={id} {...props}>{children}</h6>,
    }

    return (
      <div
        ref={combinedRef}
        className={`markdown-preview ${className}`}
        data-theme="auto"
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[
            rehypeKatex,
            [rehypeHighlight, { detect: true }],
            rehypeRaw,
            rehypeSlug,
          ]}
          components={customComponents}
        >
          {content}
        </ReactMarkdown>
      </div>
    )
  }
)

MarkdownPreview.displayName = 'MarkdownPreview'

export default MarkdownPreview
