import * as XLSX from 'xlsx'

export type CellValue = string | number | boolean | null

export interface SheetData {
  name: string
  header: string[]
  rows: CellValue[][]
}

export interface WorkbookData {
  fileName: string
  sheets: SheetData[]
}

export interface SplitGroup {
  groupValue: string
  rows: CellValue[][]
}

const EMPTY_GROUP_LABEL = '(空)'

function normalizeHeader(headerRow: unknown[]): string[] {
  return headerRow.map((cell, index) => {
    const value = String(cell ?? '').trim()
    return value.length > 0 ? value : `列${index + 1}`
  })
}

function normalizeCellValue(cell: unknown): CellValue {
  if (cell === undefined || cell === null || cell === '') {
    return null
  }
  if (
    typeof cell === 'string' ||
    typeof cell === 'number' ||
    typeof cell === 'boolean'
  ) {
    return cell
  }
  return String(cell)
}

export async function readWorkbook(file: File): Promise<WorkbookData> {
  const arrayBuffer = await file.arrayBuffer()
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheets: SheetData[] = workbook.SheetNames.map((sheetName) => {
    const worksheet = workbook.Sheets[sheetName]
    const matrix = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: null,
      raw: true,
    }) as unknown[][]

    const [headerRow = [], ...bodyRows] = matrix
    const header = normalizeHeader(headerRow)
    const rows = bodyRows.map((row) => row.map((cell) => normalizeCellValue(cell)))

    return {
      name: sheetName,
      header,
      rows,
    }
  })

  return {
    fileName: file.name,
    sheets,
  }
}

export async function splitByColumn(
  rows: CellValue[][],
  columnIndex: number,
): Promise<SplitGroup[]> {
  const groups = new Map<string, CellValue[][]>()

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]
    const rawValue = row[columnIndex]
    const normalizedValue = String(rawValue ?? '').trim()
    const groupValue = normalizedValue.length > 0 ? normalizedValue : EMPTY_GROUP_LABEL

    const current = groups.get(groupValue)
    if (current) {
      current.push(row)
    } else {
      groups.set(groupValue, [row])
    }

    if (i > 0 && i % 2000 === 0) {
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  }

  return Array.from(groups.entries()).map(([groupValue, groupedRows]) => ({
    groupValue,
    rows: groupedRows,
  }))
}

export function makeXlsxBytes(header: string[], rows: CellValue[][]): Uint8Array {
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.aoa_to_sheet([header, ...rows])
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
  return XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as Uint8Array
}
