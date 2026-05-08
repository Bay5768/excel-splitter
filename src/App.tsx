import { useMemo, useState } from 'react'
import { ConfigForm } from './components/ConfigForm'
import { Dropzone } from './components/Dropzone'
import { FilePreview } from './components/FilePreview'
import {
  makeXlsxBytes,
  readWorkbook,
  splitByColumn,
  type SplitGroup,
  type WorkbookData,
} from './lib/excel'
import { buildFileNames, type NamingMode } from './lib/naming'
import {
  pickDirectory,
  saveFilesAsZip,
  saveFilesToDirectory,
  supportsDirectoryPicker,
  type ExportFile,
} from './lib/save'

function App() {
  const [workbook, setWorkbook] = useState<WorkbookData | null>(null)
  const [selectedSheet, setSelectedSheet] = useState('')
  const [splitColumnIndex, setSplitColumnIndex] = useState(0)
  const [namingMode, setNamingMode] = useState<NamingMode>('auto_by_value')
  const [template, setTemplate] = useState('2026-{value}.xlsx')
  const [groups, setGroups] = useState<SplitGroup[]>([])
  const [manualNames, setManualNames] = useState<Record<string, string>>({})
  const [isBusy, setIsBusy] = useState(false)
  const [isDirectoryPickerOpen, setIsDirectoryPickerOpen] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const canSaveToDirectory = supportsDirectoryPicker()
  const selectedSheetData = useMemo(
    () => workbook?.sheets.find((sheet) => sheet.name === selectedSheet) ?? null,
    [workbook, selectedSheet],
  )

  const namesByGroup = useMemo(
    () => buildFileNames(groups, namingMode, template, manualNames),
    [groups, manualNames, namingMode, template],
  )

  const exportFiles = useMemo<ExportFile[]>(() => {
    if (!selectedSheetData) {
      return []
    }

    return groups.map((group) => ({
      name: namesByGroup[group.groupValue],
      bytes: makeXlsxBytes(selectedSheetData.header, group.rows),
    }))
  }, [groups, namesByGroup, selectedSheetData])

  const recomputeGroups = async (
    sourceWorkbook: WorkbookData,
    sheetName: string,
    columnIndex: number,
  ) => {
    const sheet = sourceWorkbook.sheets.find((item) => item.name === sheetName)
    if (!sheet) {
      setGroups([])
      return
    }

    setIsBusy(true)
    setError('')
    setSuccess('')
    try {
      const result = await splitByColumn(sheet.rows, columnIndex)
      setGroups(result)
    } catch {
      setError('拆分失败，请检查文件格式后重试。')
    } finally {
      setIsBusy(false)
    }
  }

  const handleSelectFile = async (file: File) => {
    if (!/\.(xlsx|xls)$/i.test(file.name)) {
      setError('请上传 .xlsx 或 .xls 文件。')
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setSuccess('文件较大，处理中可能需要一些时间。')
    } else {
      setSuccess('')
    }
    setError('')
    setIsBusy(true)

    try {
      const parsed = await readWorkbook(file)
      setWorkbook(parsed)
      const firstSheet = parsed.sheets[0]
      setSelectedSheet(firstSheet?.name ?? '')
      setSplitColumnIndex(0)
      setManualNames({})
      if (firstSheet) {
        await recomputeGroups(parsed, firstSheet.name, 0)
      } else {
        setGroups([])
      }
    } catch {
      setError('文件解析失败，请确认是有效的 Excel 文件。')
    } finally {
      setIsBusy(false)
    }
  }

  const handleSelectSheet = async (sheetName: string) => {
    if (!workbook) {
      return
    }
    setSelectedSheet(sheetName)
    setManualNames({})
    await recomputeGroups(workbook, sheetName, splitColumnIndex)
  }

  const handleSelectSplitColumn = async (index: number) => {
    if (!workbook) {
      return
    }
    setSplitColumnIndex(index)
    setManualNames({})
    await recomputeGroups(workbook, selectedSheet, index)
  }

  const handleExportToDirectory = async () => {
    if (exportFiles.length === 0 || isDirectoryPickerOpen) {
      return
    }
    setError('')
    setSuccess('')
    setIsDirectoryPickerOpen(true)
    try {
      const directoryHandle = await pickDirectory()
      setIsBusy(true)
      await saveFilesToDirectory(directoryHandle, exportFiles)
      setSuccess(`已保存 ${exportFiles.length} 个文件到本地文件夹。`)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      if (
        err instanceof Error &&
        err.message.includes('File picker already active')
      ) {
        setError('目录选择窗口已打开，请先在系统弹窗中完成选择或取消。')
        return
      }
      const message = err instanceof Error ? err.message : '保存失败。'
      setError(message)
    } finally {
      setIsBusy(false)
      setIsDirectoryPickerOpen(false)
    }
  }

  const handleExportZip = async () => {
    if (exportFiles.length === 0) {
      return
    }
    setIsBusy(true)
    setError('')
    setSuccess('')
    try {
      await saveFilesAsZip(exportFiles, 'excel-splitted-files.zip')
      setSuccess(`已生成 ZIP，包含 ${exportFiles.length} 个文件。`)
    } catch {
      setError('ZIP 生成失败，请重试。')
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 text-slate-900">
      <header className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <h1 className="text-2xl font-bold">Excel 按列拆分工具</h1>
        <p className="mt-2 text-sm text-slate-600">
          上传 Excel，按指定列拆分成多个文件，支持自动命名、模板命名和逐个手动命名。
        </p>
      </header>

      <section className="mb-5">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">1. 上传文件</h2>
        <Dropzone onSelectFile={handleSelectFile} disabled={false} />
        {workbook && (
          <p className="mt-3 text-sm text-slate-600">
            当前文件：{workbook.fileName}，共 {workbook.sheets.length} 个 Sheet
          </p>
        )}
      </section>

      {selectedSheetData && (
        <section className="mb-5">
          <ConfigForm
            sheetNames={workbook?.sheets.map((sheet) => sheet.name) ?? []}
            selectedSheet={selectedSheet}
            onSelectSheet={(value) => void handleSelectSheet(value)}
            headers={selectedSheetData.header}
            splitColumnIndex={splitColumnIndex}
            onSelectSplitColumn={(value) => void handleSelectSplitColumn(value)}
            namingMode={namingMode}
            onSelectNamingMode={setNamingMode}
            template={template}
            onTemplateChange={setTemplate}
          />
        </section>
      )}

      {selectedSheetData && groups.length > 0 && (
        <section className="mb-5">
          <FilePreview
            groups={groups}
            namesByGroup={namesByGroup}
            canEditNames={namingMode === 'manual_each'}
            onChangeName={(groupValue, fileName) =>
              setManualNames((prev) => ({ ...prev, [groupValue]: fileName }))
            }
          />
        </section>
      )}

      {selectedSheetData && groups.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">4. 导出</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={isBusy || isDirectoryPickerOpen || !canSaveToDirectory}
              onClick={() => void handleExportToDirectory()}
            >
              {isDirectoryPickerOpen
                ? '请在弹窗中选择目录...'
                : '保存到指定文件夹'}
            </button>
            <button
              type="button"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={isBusy}
              onClick={() => void handleExportZip()}
            >
              下载 ZIP
            </button>
          </div>
          {!canSaveToDirectory && (
            <p className="mt-3 text-sm text-amber-700">
              当前浏览器不支持“保存到文件夹”，请使用 Chrome/Edge/Arc 或改用 ZIP 下载。
            </p>
          )}
        </section>
      )}

      {isBusy && <p className="mt-4 text-sm text-blue-600">处理中，请稍候...</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-4 text-sm text-emerald-600">{success}</p>}
    </main>
  )
}

export default App
