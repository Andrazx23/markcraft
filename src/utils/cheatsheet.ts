export const CHEATSHEET_CONTENT = `# Markdown Cheat Sheet

## Headings

\`\`\`
# Heading 1
## Heading 2
### Heading 3
#### Heading 4
##### Heading 5
###### Heading 6
\`\`\`

## Text Formatting

\`\`\`
**bold text**
*italic text*
***bold italic***
~~strikethrough~~
\`inline code\`
\`\`\`

## Links

\`\`\`
[Link Text](https://example.com)
[Link with Title](https://example.com "Title")
\`\`\`

## Images

\`\`\`
![Alt Text](image-url.png)
\`\`\`

## Lists

### Unordered
\`\`\`
- Item 1
- Item 2
  - Nested item
  - Nested item
\`\`\`

### Ordered
\`\`\`
1. First item
2. Second item
3. Third item
\`\`\`

### Task Lists
\`\`\`
- [x] Completed task
- [ ] Incomplete task
- [ ] Another task
\`\`\`

## Blockquotes

\`\`\`
> This is a blockquote.
> It can span multiple lines.
>
> And have multiple paragraphs.
\`\`\`

## Code

### Inline
\`\`\`
Use \`inline code\` in your text.
\`\`\`

### Code Blocks
\`\`\`javascript
function hello() {
  console.log("Hello, World!");
}
\`\`\`

## Tables

\`\`\`
| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Cell 1   | Cell 2   | Cell 3   |
| Cell 4   | Cell 5   | Cell 6   |
\`\`\`

## Horizontal Rule

\`\`\`
---
***
___
\`\`\`

## Math (LaTeX)

### Inline
\`\`\`
The equation $E = mc^2$ is famous.
\`\`\`

### Block
\`\`\`
$$
\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}
$$
\`\`\`

## Mermaid Diagrams

\`\`\`
\`\`\`mermaid
graph TD
    A[Start] --> B[Process]
    B --> C[End]
\`\`\`
\`\`\`

## Extended Syntax

### Footnotes
\`\`\`
Here is a footnote reference.[^1]

[^1]: Here is the footnote.
\`\`\`

### Definition Lists
\`\`\`
Term
: Definition
\`\`\`

---

*Press Ctrl+B for bold, Ctrl+I for italic, Ctrl+K for links*
`
