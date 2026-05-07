import type { NamingMode } from '../lib/naming'

interface ConfigFormProps {
  sheetNames: string[]
  selectedSheet: string
  onSelectSheet: (sheetName: string) => void
  headers: string[]
  splitColumnIndex: number
  onSelectSplitColumn: (index: number) => void
  namingMode: NamingMode
  onSelectNamingMode: (mode: NamingMode) => void
  template: string
  onTemplateChange: (value: string) => void
}

export function ConfigForm({
  sheetNames,
  selectedSheet,
  onSelectSheet,
  headers,
  splitColumnIndex,
  onSelectSplitColumn,
  namingMode,
  onSelectNamingMode,
  template,
  onTemplateChange,
}: ConfigFormProps) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-slate-900">2. 拆分配置</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          选择 Sheet
          <select
            className="rounded-lg border border-slate-300 p-2"
            value={selectedSheet}
            onChange={(event) => onSelectSheet(event.target.value)}
          >
            {sheetNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-slate-700">
          按哪一列拆分
          <select
            className="rounded-lg border border-slate-300 p-2"
            value={splitColumnIndex}
            onChange={(event) => onSelectSplitColumn(Number(event.target.value))}
          >
            {headers.map((header, index) => (
              <option key={`${header}-${index}`} value={index}>
                {index + 1}. {header}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium text-slate-700">命名方式</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="namingMode"
            checked={namingMode === 'auto_by_value'}
            onChange={() => onSelectNamingMode('auto_by_value')}
          />
          自动按列值命名（例如：销售部.xlsx）
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="namingMode"
            checked={namingMode === 'prefix_template'}
            onChange={() => onSelectNamingMode('prefix_template')}
          />
          统一模板命名（例如：2026-{'{value}'}.xlsx）
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="namingMode"
            checked={namingMode === 'manual_each'}
            onChange={() => onSelectNamingMode('manual_each')}
          />
          每个分组手动命名
        </label>
      </fieldset>

      {namingMode === 'prefix_template' && (
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          文件名模板（使用 {'{value}'} 占位）
          <input
            className="rounded-lg border border-slate-300 p-2"
            value={template}
            onChange={(event) => onTemplateChange(event.target.value)}
            placeholder="2026-{value}.xlsx"
          />
        </label>
      )}
    </div>
  )
}
