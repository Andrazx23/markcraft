import { useEffect, useRef, useCallback } from 'react'

export function useScrollSync(
  editorRef: React.RefObject<HTMLElement>,
  previewRef: React.RefObject<HTMLElement>,
  enabled: boolean = true
) {
  const syncingRef = useRef(false)

  const handleEditorScroll = useCallback(() => {
    if (!enabled || syncingRef.current || !editorRef.current || !previewRef.current) return
    const editor = editorRef.current
    const preview = previewRef.current
    const scrollPercent = editor.scrollTop / (editor.scrollHeight - editor.clientHeight)
    syncingRef.current = true
    preview.scrollTop = scrollPercent * (preview.scrollHeight - preview.clientHeight)
    setTimeout(() => { syncingRef.current = false }, 50)
  }, [enabled, editorRef, previewRef])

  const handlePreviewScroll = useCallback(() => {
    if (!enabled || syncingRef.current || !editorRef.current || !previewRef.current) return
    const editor = editorRef.current
    const preview = previewRef.current
    const scrollPercent = preview.scrollTop / (preview.scrollHeight - preview.clientHeight)
    syncingRef.current = true
    editor.scrollTop = scrollPercent * (editor.scrollHeight - editor.clientHeight)
    setTimeout(() => { syncingRef.current = false }, 50)
  }, [enabled, editorRef, previewRef])

  useEffect(() => {
    const editor = editorRef.current
    const preview = previewRef.current
    if (!editor || !preview || !enabled) return
    editor.addEventListener('scroll', handleEditorScroll)
    preview.addEventListener('scroll', handlePreviewScroll)
    return () => {
      editor.removeEventListener('scroll', handleEditorScroll)
      preview.removeEventListener('scroll', handlePreviewScroll)
    }
  }, [enabled, handleEditorScroll, handlePreviewScroll, editorRef, previewRef])
}
