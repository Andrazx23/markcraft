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
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('mermaid')) return 'vendor-mermaid'
            if (id.includes('@codemirror') || id.includes('@uiw/react-codemirror')) return 'vendor-editor'
            if (id.includes('react-markdown') || id.includes('remark-') || id.includes('rehype-')) return 'vendor-markdown'
            if (id.includes('react-dom')) return 'vendor-react'
            return 'vendor-misc'
          }
        },
      },
    },
  },
})
