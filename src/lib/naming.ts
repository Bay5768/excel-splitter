import type { SplitGroup } from './excel'

export type NamingMode = 'auto_by_value' | 'manual_each' | 'prefix_template'

const INVALID_FILENAME_CHARS = /[\\/:*?"<>|]/g

export function sanitizeFileName(input: string): string {
  const replaced = input.replace(INVALID_FILENAME_CHARS, '_').trim()
  return replaced.length > 0 ? replaced : '未命名'
}

function withXlsxSuffix(fileName: string): string {
  return fileName.toLowerCase().endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
}

export function ensureUniqueFileNames(
  namesByGroup: Record<string, string>,
): Record<string, string> {
  const seen = new Map<string, number>()
  const result: Record<string, string> = {}

  Object.entries(namesByGroup).forEach(([groupValue, originalName]) => {
    const safeName = withXlsxSuffix(sanitizeFileName(originalName))
    const normalizedKey = safeName.toLowerCase()
    const existingCount = seen.get(normalizedKey) ?? 0

    if (existingCount === 0) {
      result[groupValue] = safeName
    } else {
      const withoutExt = safeName.replace(/\.xlsx$/i, '')
      result[groupValue] = `${withoutExt} (${existingCount + 1}).xlsx`
    }
    seen.set(normalizedKey, existingCount + 1)
  })

  return result
}

export function buildFileNames(
  groups: SplitGroup[],
  mode: NamingMode,
  template: string,
  manualNames: Record<string, string>,
): Record<string, string> {
  const baseNames: Record<string, string> = {}

  groups.forEach((group) => {
    if (mode === 'manual_each') {
      const existing = manualNames[group.groupValue]
      baseNames[group.groupValue] = existing || `${group.groupValue}.xlsx`
      return
    }

    if (mode === 'prefix_template') {
      const rendered = template.replaceAll('{value}', group.groupValue)
      baseNames[group.groupValue] = rendered
      return
    }

    baseNames[group.groupValue] = `${group.groupValue}.xlsx`
  })

  return ensureUniqueFileNames(baseNames)
}
