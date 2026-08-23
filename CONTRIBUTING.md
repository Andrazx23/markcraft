# Contributing to MarkCraft

Thank you for your interest in contributing to MarkCraft!

## How to Contribute

### Reporting Bugs

If you find a bug, please open an issue with:
- A clear, descriptive title
- Steps to reproduce the bug
- Expected vs actual behavior
- Your environment (OS, browser, Node version)

### Suggesting Features

We welcome feature requests! Please open an issue with:
- A clear description of the feature
- Why you think it would be valuable
- Any relevant examples or mockups

### Pull Requests

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/YOUR_USERNAME/markcraft.git`
3. **Create a branch**: `git checkout -b feature/your-feature-name`
4. **Install dependencies**: `npm install`
5. **Run the dev server**: `npm run dev`
6. **Make your changes** — please follow the code style
7. **Test** your changes in the browser
8. **Build** to ensure no errors: `npm run build`
9. **Commit**: `git commit -m 'Add: your feature description'`
10. **Push**: `git push origin feature/your-feature-name`
11. **Open a Pull Request** on GitHub

### Code Style

- Use **TypeScript** for all new code
- Use **Tailwind CSS** classes for styling (no inline styles unless necessary)
- Keep components **small and focused**
- Add **comments** for non-obvious code
- Use **inline SVG** for icons (no emoji in UI)
- Follow the existing **folder structure**

### Development Setup

```bash
# Clone the repo
git clone https://github.com/Andrazx23/markcraft.git
cd markcraft

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Project Structure

- `src/components/` — React components (Editor, Preview, Layout, Export, Templates)
- `src/stores/` — Zustand state stores
- `src/hooks/` — Custom React hooks
- `src/utils/` — Utility functions
- `src/types/` — TypeScript type definitions
- `src/styles/` — CSS files

### Component Guidelines

When creating a new component:
1. Put it in the appropriate `src/components/` subfolder
2. Use functional components with TypeScript
3. Export the component as a named export
4. Keep props interfaces in the same file or in `src/types/editor.ts`
5. Use Tailwind CSS for all styling

### Testing

Please test your changes manually:
1. Run `npm run dev` and open the app
2. Test the feature or bug fix
3. Test related functionality to ensure no regressions
4. Test in both light and dark modes
5. Test in both split and single-view modes

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for making MarkCraft better! 🙏
