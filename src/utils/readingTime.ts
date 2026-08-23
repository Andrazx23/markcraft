export function countWords(text: string): number {
  if (!text.trim()) return 0
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length
}

export function countChars(text: string): number {
  return text.length
}

export function countCharsNoSpaces(text: string): number {
  return text.replace(/\s/g, '').length
}

export function countLines(text: string): number {
  if (!text) return 0
  return text.split('\n').length
}

export function estimateReadingTime(text: string): number {
  const wordsPerMinute = 200
  const words = countWords(text)
  return Math.max(1, Math.ceil(words / wordsPerMinute))
}
