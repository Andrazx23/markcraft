import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export async function exportToPdf(htmlContent: string, filename: string): Promise<void> {
  // Create a temporary container with the rendered HTML
  const container = document.createElement('div')
  container.innerHTML = htmlContent
  container.style.position = 'absolute'
  container.style.left = '-9999px'
  container.style.top = '0'
  container.style.width = '794px' // A4 width in pixels at 96 DPI
  container.style.padding = '48px'
  container.style.background = 'white'
  container.style.fontFamily = "'Inter', system-ui, sans-serif"
  container.style.fontSize = '12px'
  container.style.lineHeight = '1.6'
  container.style.color = '#1e293b'

  // Apply dark-mode-aware styles
  const isDark = document.documentElement.classList.contains('dark')
  if (isDark) {
    container.style.background = '#0f172a'
    container.style.color = '#e2e8f0'
  }

  document.body.appendChild(container)

  try {
    // Wait for fonts and images to load
    await document.fonts.ready

    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: isDark ? '#0f172a' : '#ffffff',
    })

    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = canvas.width
    const imgHeight = canvas.height

    // Calculate aspect ratio to fit content on page
    const ratio = Math.min(pdfWidth / (imgWidth / 2), pdfHeight / (imgHeight / 2))

    let yOffset = 0
    let remainingHeight = imgHeight

    // Page dimensions in mm
    const pageContentHeight = pdfHeight - 20 // margins

    while (remainingHeight > 0) {
      if (yOffset > 0) {
        pdf.addPage()
      }

      const sliceHeight = Math.min(
        pageContentHeight * (imgHeight / (imgHeight * ratio)),
        imgHeight - yOffset
      )

      pdf.addImage(
        imgData,
        'PNG',
        0,
        10 - (yOffset * ratio) / 2,
        pdfWidth,
        (imgHeight * ratio) / 2,
        undefined,
        'FAST'
      )

      yOffset += (pageContentHeight / ratio) * 2
      remainingHeight -= (pageContentHeight / ratio) * 2
    }

    pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
  } finally {
    document.body.removeChild(container)
  }
}
