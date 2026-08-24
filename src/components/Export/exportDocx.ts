import { Document, Packer, Paragraph, TextRun, HeadingLevel, convertInchesToTwip } from 'docx'
import { downloadFile } from '../../utils/fileHelpers'

function htmlToDocxParagraphs(html: string): Paragraph[] {
  const paragraphs: Paragraph[] = []
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html

  function processNode(node: Node): void {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim()
      if (text) {
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text })],
          spacing: { after: 120 },
        }))
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement
      const tag = el.tagName?.toLowerCase()
      const children = Array.from(el.childNodes)

      if (tag === 'h1') {
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text: el.textContent || '', bold: true, size: 48 })],
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 },
        }))
      } else if (tag === 'h2') {
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text: el.textContent || '', bold: true, size: 36 })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 150 },
        }))
      } else if (tag === 'h3') {
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text: el.textContent || '', bold: true, size: 28 })],
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 240, after: 120 },
        }))
      } else if (tag === 'p') {
        const runs: TextRun[] = []
        el.childNodes.forEach(child => {
          if (child.nodeType === Node.TEXT_NODE) {
            const text = child.textContent?.trim()
            if (text) runs.push(new TextRun({ text }))
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const cel = child as HTMLElement
            if (cel.tagName?.toLowerCase() === 'strong' || cel.tagName?.toLowerCase() === 'b') {
              runs.push(new TextRun({ text: cel.textContent || '', bold: true }))
            } else if (cel.tagName?.toLowerCase() === 'em' || cel.tagName?.toLowerCase() === 'i') {
              runs.push(new TextRun({ text: cel.textContent || '', italics: true }))
            } else if (cel.tagName?.toLowerCase() === 'code') {
              runs.push(new TextRun({ text: cel.textContent || '', font: 'Courier New', size: 20 }))
            } else if (cel.tagName?.toLowerCase() === 'a') {
              runs.push(new TextRun({ text: cel.textContent || '', color: '0563C1', underline: {} }))
            } else {
              runs.push(new TextRun({ text: cel.textContent || '' }))
            }
          }
        })
        if (runs.length > 0) {
          paragraphs.push(new Paragraph({
            children: runs,
            spacing: { after: 120 },
          }))
        }
      } else if (tag === 'pre' || tag === 'code') {
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text: el.textContent || '', font: 'Courier New', size: 18 })],
          spacing: { before: 60, after: 120 },
        }))
      } else if (tag === 'blockquote') {
        el.childNodes.forEach(child => processNode(child))
        paragraphs.push(new Paragraph({ children: [], spacing: { after: 80 } }))
      } else if (tag === 'li') {
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text: `• ${el.textContent || ''}` })],
          spacing: { after: 60 },
        }))
      } else if (tag === 'hr') {
        paragraphs.push(new Paragraph({ children: [], spacing: { before: 200, after: 200 } }))
      } else {
        children.forEach(child => processNode(child))
      }
    }
  }

  tempDiv.childNodes.forEach(child => processNode(child))
  return paragraphs
}

export async function exportToDocx(htmlContent: string, title: string, filename: string): Promise<void> {
  const paragraphs = htmlToDocxParagraphs(htmlContent)

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(1),
            right: convertInchesToTwip(1),
            bottom: convertInchesToTwip(1),
            left: convertInchesToTwip(1),
          },
        },
      },
      children: [
        new Paragraph({
          children: [new TextRun({ text: title, bold: true, size: 56 })],
          heading: HeadingLevel.TITLE,
          spacing: { after: 400 },
        }),
        ...paragraphs,
      ],
    }],
    creator: 'MarkCraft',
    title,
    description: title,
  })

  const buffer = await Packer.toBuffer(doc)
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })

  const fullFilename = filename.endsWith('.docx') ? filename : `${filename}.docx`
  downloadFile(blob, fullFilename)
}
