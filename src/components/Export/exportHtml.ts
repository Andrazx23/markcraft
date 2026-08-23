import { downloadFile } from '../../utils/fileHelpers'

export function exportToHtml(htmlContent: string, title: string, filename: string): void {
  const isDark = document.documentElement.classList.contains('dark')

  const standaloneHtml = `<!DOCTYPE html>
<html lang="en" ${isDark ? 'class="dark"' : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      font-size: 16px;
      line-height: 1.7;
      color: #1e293b;
      background: #ffffff;
      padding: 48px 24px;
    }

    .dark body {
      color: #e2e8f0;
      background: #0f172a;
    }

    .content {
      max-width: 768px;
      margin: 0 auto;
    }

    h1, h2, h3, h4, h5, h6 {
      font-weight: 600;
      line-height: 1.3;
      margin-top: 1.8em;
      margin-bottom: 0.6em;
      color: #0f172a;
    }

    .dark h1, .dark h2, .dark h3, .dark h4, .dark h5, .dark h6 {
      color: #f1f5f9;
    }

    h1 { font-size: 2em; border-bottom: 2px solid #e2e8f0; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.2em; }
    h3 { font-size: 1.25em; }
    h4 { font-size: 1.1em; }
    h5 { font-size: 1em; }
    h6 { font-size: 0.9em; color: #64748b; }

    p { margin: 1em 0; }

    a { color: #6366f1; text-decoration: underline; }
    a:hover { color: #4f46e5; }

    strong { font-weight: 600; }
    em { font-style: italic; }
    del { text-decoration: line-through; color: #64748b; }

    code {
      font-family: 'JetBrains Mono', 'Fira Code', monospace;
      font-size: 0.875em;
      background: #f1f5f9;
      padding: 0.2em 0.4em;
      border-radius: 4px;
      color: #7c3aed;
    }

    .dark code {
      background: #1e293b;
      color: #a78bfa;
    }

    pre {
      background: #1e293b;
      color: #e2e8f0;
      padding: 16px 20px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 1.2em 0;
    }

    .dark pre {
      background: #0f172a;
      border: 1px solid #1e293b;
    }

    pre code {
      background: transparent;
      padding: 0;
      color: inherit;
      font-size: 0.875em;
    }

    blockquote {
      border-left: 4px solid #6366f1;
      padding: 4px 16px;
      margin: 1.2em 0;
      color: #475569;
      font-style: italic;
    }

    .dark blockquote {
      color: #94a3b8;
      border-left-color: #818cf8;
    }

    ul, ol {
      padding-left: 1.5em;
      margin: 1em 0;
    }

    li { margin: 0.3em 0; }

    li > ul, li > ol { margin: 0.3em 0; }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.2em 0;
    }

    th, td {
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      text-align: left;
    }

    .dark th, .dark td {
      border-color: #1e293b;
    }

    th {
      background: #f8fafc;
      font-weight: 600;
    }

    .dark th {
      background: #1e293b;
    }

    hr {
      border: none;
      border-top: 2px solid #e2e8f0;
      margin: 2em 0;
    }

    .dark hr {
      border-top-color: #1e293b;
    }

    img {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      margin: 1em 0;
    }

    /* GFM table striping */
    tbody tr:nth-child(even) { background: #f8fafc; }
    .dark tbody tr:nth-child(even) { background: #1e293b; }

    /* Syntax highlighting (basic) */
    .hljs-keyword, .hljs-selector-tag { color: #c084fc; }
    .hljs-string, .hljs-attr { color: #86efac; }
    .hljs-comment { color: #64748b; }
    .hljs-number { color: #fde68a; }
    .hljs-title, .hljs-section { color: #67e8f9; }
    .hljs-built_in { color: #f9a8d4; }

    @media print {
      body { padding: 0; }
      pre { white-space: pre-wrap; }
    }
  </style>
</head>
<body>
  <div class="content">
    ${htmlContent}
  </div>
</body>
</html>`

  const fullFilename = filename.endsWith('.html') ? filename : `${filename}.html`
  downloadFile(standaloneHtml, fullFilename, 'text/html')
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
