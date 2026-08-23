declare module 'html-to-docx' {
  export default function HTMLtoDOCX(
    html: string,
    file: File | null,
    options?: {
      title?: string
      subject?: string
      creator?: string
      producer?: string
      keywords?: string
      description?: string
      copyright?: string
      category?: string
      language?: string
      pageSize?: { width?: number; height?: number; orientation?: 'portrait' | 'landscape' }
      margins?: { top?: number; right?: number; bottom?: number; left?: number }
    }
  ): Promise<Buffer>
}
