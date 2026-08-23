import { downloadFile } from '../../utils/fileHelpers'

export function exportToMd(content: string, filename: string): void {
  const fullFilename = filename.endsWith('.md') ? filename : `${filename}.md`
  downloadFile(content, fullFilename, 'text/markdown;charset=utf-8')
}
