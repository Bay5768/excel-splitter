import JSZip from 'jszip'
import { saveAs } from 'file-saver'

export interface ExportFile {
  name: string
  bytes: Uint8Array
}

type ShowDirectoryPicker = (options?: { mode?: 'read' | 'readwrite' }) => Promise<{
  getFileHandle: (
    name: string,
    options?: { create?: boolean },
  ) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob | Uint8Array) => Promise<void>
      close: () => Promise<void>
    }>
  }>
}>

export function supportsDirectoryPicker(): boolean {
  const win = window as Window & { showDirectoryPicker?: ShowDirectoryPicker }
  return typeof win.showDirectoryPicker === 'function'
}

export async function saveFilesToDirectory(files: ExportFile[]): Promise<void> {
  const win = window as Window & { showDirectoryPicker?: ShowDirectoryPicker }
  if (!win.showDirectoryPicker) {
    throw new Error('当前浏览器不支持保存到本地文件夹，请改用 ZIP 下载。')
  }

  const directoryHandle = await win.showDirectoryPicker({ mode: 'readwrite' })
  for (const file of files) {
    const fileHandle = await directoryHandle.getFileHandle(file.name, { create: true })
    const writable = await fileHandle.createWritable()
    await writable.write(file.bytes)
    await writable.close()
  }
}

export async function saveFilesAsZip(
  files: ExportFile[],
  zipFileName = 'split-results.zip',
): Promise<void> {
  const zip = new JSZip()
  files.forEach((file) => {
    zip.file(file.name, file.bytes)
  })

  const blob = await zip.generateAsync({ type: 'blob' })
  saveAs(blob, zipFileName)
}
