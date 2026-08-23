import HTMLtoDOCX from 'html-to-docx'
import { downloadFile } from '../../utils/fileHelpers'

export async function exportToDocx(htmlContent: string, title: string, filename: string): Promise<void> {
  const wrappedHtml = `
    <h1>${title}</h1>
    ${htmlContent}
  `

  const docxBuffer = await HTMLtoDOCX(wrappedHtml, null, {
    title,
    subject: title,
    creator: 'MarkCraft',
    producer: 'MarkCraft',
  })

  const blob = new Blob([docxBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })

  const fullFilename = filename.endsWith('.docx') ? filename : `${filename}.docx`
  downloadFile(blob, fullFilename)
}
