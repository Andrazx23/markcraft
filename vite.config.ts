import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-editor': ['@codemirror/view', '@codemirror/state', '@codemirror/commands', '@codemirror/lang-markdown', '@codemirror/language', '@codemirror/language-data', '@codemirror/search', '@uiw/react-codemirror', '@uiw/codemirror-theme-vscode'],
          'vendor-markdown': ['react-markdown', 'remark-gfm', 'remark-math', 'rehype-katex', 'rehype-highlight', 'rehype-raw', 'rehype-slug'],
          'vendor-mermaid': ['mermaid'],
          'vendor-utils': ['zustand', 'file-saver', 'html2canvas', 'jspdf', 'docx', 'html-to-docx'],
        },
      },
    },
  },
})
