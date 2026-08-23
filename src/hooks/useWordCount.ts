import { useMemo } from 'react'

export function useWordCount(text: string) {
  return useMemo(() => {
    if (!text.trim()) return { words: 0, chars: 0, charsNoSpaces: 0, lines: 0, readingTime: 1 }
    const words = text.trim().split(/\s+/).filter(Boolean).length
    const chars = text.length
    const charsNoSpaces = text.replace(/\s/g, '').length
    const lines = text.split('\n').length
    const readingTime = Math.max(1, Math.ceil(words / 200))
    return { words, chars, charsNoSpaces, lines, readingTime }
  }, [text])
}
