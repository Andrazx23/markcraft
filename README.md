# MarkCraft — Markdown Editor

<div align="center">

![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Version](https://img.shields.io/badge/version-1.0.0-6366f1.svg)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)
![Open Source](https://img.shields.io/badge/Open%20Source-Yes!-green.svg)

**MarkCraft** is a powerful, free, and open-source Markdown editor with real-time preview, syntax highlighting, and multi-format export.

**[Live Demo](https://andrazx23.github.io/markcraft/)** &nbsp;|&nbsp; **[Report Bug](https://github.com/Andrazx23/markcraft/issues)** &nbsp;|&nbsp; **[Request Feature](https://github.com/Andrazx23/markcraft/issues)**

</div>

---

## Features

### Editor
- Syntax highlighting for Markdown
- Line numbers
- Auto-complete for Markdown syntax
- Toolbar with formatting buttons (Bold, Italic, Headings, Links, Images, Code, Tables, Lists, etc.)
- Keyboard shortcuts (Ctrl+B, Ctrl+I, Ctrl+K, and many more)
- Drag & drop image support (converts to base64 inline)
- Find & Replace (Ctrl+H)
- Real-time word count, character count, and reading time
- Undo/Redo history

### Live Preview
- Real-time split view preview
- Scroll sync between editor and preview
- GitHub Flavored Markdown (GFM) support
- Syntax highlighting for 100+ programming languages
- Math/LaTeX rendering (KaTeX)
- Mermaid diagram rendering
- Auto-generated Table of Contents

### Export
- **PDF** — Clean, styled document
- **HTML** — Standalone file with embedded CSS
- **DOCX** — Microsoft Word document
- **Markdown** — Plain .md file
- Copy as HTML
- Copy as Rich Text

### Modes & Layout
- Split view (editor + preview side by side) — default
- Editor only mode
- Preview only mode (reading/presentation mode)
- Focus/Zen mode (distraction-free)
- Dark mode / Light mode / Auto (system preference)
- Adjustable split ratio via drag
- Fullscreen mode
- Multi-tab document editing

### File Management
- Create new documents (multi-tab)
- Open .md files from your computer
- Auto-save to localStorage
- Export/Import all documents as JSON backup
- Recent files list

### Extras
- Document templates (README, Blog Post, Meeting Notes, Changelog, Resume)
- Table of Contents auto-generation
- Outline/sidebar navigation
- Markdown cheat sheet panel
- Command palette (Ctrl+P)
- Custom CSS injection for preview
- PWA support (install as desktop app)
- Privacy-friendly — no login required, all data stored locally

---

## Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation & Run

```bash
# Clone the repository
git clone https://github.com/Andrazx23/markcraft.git

# Navigate to the project directory
cd markcraft

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

The output will be in the `dist/` directory.

### Deploy to GitHub Pages

```bash
npm run deploy
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+B` | Bold |
| `Ctrl+I` | Italic |
| `Ctrl+K` | Insert Link |
| `Ctrl+Shift+K` | Insert Code Block |
| `Ctrl+H` | Find & Replace |
| `Ctrl+\\` | Toggle Preview |
| `Ctrl+Shift+F` | Focus Mode |
| `Ctrl+P` | Command Palette |
| `Ctrl+S` | Save / Download .md |
| `Ctrl+Shift+P` | New Document |
| `Ctrl+1` – `Ctrl+6` | Heading 1–6 |
| `Tab` | Indent |
| `Shift+Tab` | Outdent |

---

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite 6
- **Editor:** CodeMirror 6
- **Markdown:** unified + remark + rehype ecosystem
- **Styling:** Tailwind CSS 3
- **State:** Zustand 5
- **PDF Export:** html2canvas + jsPDF
- **DOCX Export:** html-to-docx
- **Math:** KaTeX
- **Diagrams:** Mermaid.js
- **Storage:** localStorage (via Zustand persist)

---

## Project Structure

```
markcraft/
├── public/
│   ├── favicon.svg
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── Editor/          # Editor, Toolbar, StatusBar, Tabs, FindReplace
│   │   ├── Preview/         # MarkdownPreview, TableOfContents
│   │   ├── Layout/          # Header, SplitPane, Sidebar, CommandPalette
│   │   ├── Export/          # PDF, HTML, DOCX, MD export
│   │   └── Templates/       # TemplateModal, template files
│   ├── stores/              # Zustand stores
│   ├── hooks/               # Custom React hooks
│   ├── utils/               # Utilities
│   ├── types/               # TypeScript types
│   ├── styles/              # Preview CSS
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── LICENSE
```

---

## Supported Markdown

MarkCraft supports **GitHub Flavored Markdown (GFM)** with extensions:

- Headings (H1–H6)
- Bold, Italic, Strikethrough
- Links and Images
- Code blocks with syntax highlighting (100+ languages)
- Tables (GFM)
- Task lists / Checkboxes
- Blockquotes
- Ordered and Unordered lists
- Horizontal rules
- Footnotes
- Emoji shortcodes (`:smile:` → 😄)
- Math/LaTeX ($inline$ and $$block$$)
- Mermaid diagrams
- HTML in Markdown

---

## Contributing

Contributions are welcome! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to submit pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## Roadmap

- [ ] Vim mode / Emacs keybindings
- [ ] Collaborative editing via WebRTC (peer-to-peer)
- [ ] Paste from HTML → auto-convert to Markdown
- [ ] Export to GitHub Gist
- [ ] Cloud sync (optional)
- [ ] Mobile responsive improvements
- [ ] Plugin system

---

## Credits

Built with these amazing open-source libraries:

- [CodeMirror](https://codemirror.net/) — Editor component
- [react-markdown](https://remark.js.org/) — Markdown parser
- [remark-gfm](https://github.com/remarkjs/remark-gfm) — GitHub Flavored Markdown
- [KaTeX](https://katex.org/) — Math rendering
- [Mermaid](https://mermaid-js.github.io/) — Diagram rendering
- [Zustand](https://github.com/pmndrs/zustand) — State management
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- [Vite](https://vitejs.dev/) — Build tool

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Star this repo if you find it useful!**

Made with ❤️ by [@Andrazx23](https://github.com/Andrazx23)

</div>
