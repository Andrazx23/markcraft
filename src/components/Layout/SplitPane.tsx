import React, { useCallback, useRef, useEffect, type ReactNode } from 'react'

interface SplitPaneProps {
  left: ReactNode
  right: ReactNode
  splitRatio?: number
  onSplitChange?: (ratio: number) => void
}

export function SplitPane({ left, right, splitRatio = 50, onSplitChange }: SplitPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const currentRatioRef = useRef(splitRatio)

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDraggingRef.current = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [])

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDraggingRef.current || !containerRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const newRatio = Math.min(Math.max((x / rect.width) * 100, 15), 85)

      currentRatioRef.current = newRatio
      if (onSplitChange) {
        onSplitChange(newRatio)
      }
    },
    [onSplitChange]
  )

  const handleMouseUp = useCallback(() => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
  }, [])

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  return (
    <div ref={containerRef} className="flex h-full w-full overflow-hidden">
      <div
        className="h-full overflow-hidden flex-shrink-0"
        style={{ width: `${currentRatioRef.current}%` }}
      >
        {left}
      </div>

      <div
        onMouseDown={handleMouseDown}
        className="w-1 flex-shrink-0 cursor-col-resize group relative"
      >
        <div className="absolute inset-y-0 w-1 -translate-x-1/2">
          <div
            className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 transition-colors duration-150
              bg-slate-300 dark:bg-slate-600 group-hover:bg-indigo-500 dark:group-hover:bg-indigo-400"
          />
        </div>
      </div>

      <div
        className="h-full overflow-hidden flex-1"
        style={{ width: `${100 - currentRatioRef.current}%` }}
      >
        {right}
      </div>
    </div>
  )
}
