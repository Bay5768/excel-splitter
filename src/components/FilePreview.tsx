import type { SplitGroup } from '../lib/excel'

interface FilePreviewProps {
  groups: SplitGroup[]
  namesByGroup: Record<string, string>
  canEditNames: boolean
  onChangeName: (groupValue: string, fileName: string) => void
}

export function FilePreview({
  groups,
  namesByGroup,
  canEditNames,
  onChangeName,
}: FilePreviewProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-lg font-semibold text-slate-900">3. 拆分预览</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-3 py-2 font-medium text-slate-700">分组值</th>
              <th className="px-3 py-2 font-medium text-slate-700">行数</th>
              <th className="px-3 py-2 font-medium text-slate-700">输出文件名</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.groupValue} className="border-b border-slate-100">
                <td className="px-3 py-2 text-slate-700">{group.groupValue}</td>
                <td className="px-3 py-2 text-slate-700">{group.rows.length}</td>
                <td className="px-3 py-2">
                  {canEditNames ? (
                    <input
                      className="w-full rounded-md border border-slate-300 px-2 py-1"
                      value={namesByGroup[group.groupValue] ?? ''}
                      onChange={(event) =>
                        onChangeName(group.groupValue, event.target.value)
                      }
                    />
                  ) : (
                    <span className="text-slate-700">
                      {namesByGroup[group.groupValue] ?? ''}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
