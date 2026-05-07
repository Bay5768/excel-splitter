import { useRef, useState } from 'react'

interface DropzoneProps {
  onSelectFile: (file: File) => void
  disabled?: boolean
}

export function Dropzone({ onSelectFile, disabled = false }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = (file: File | undefined) => {
    if (!file || disabled) {
      return
    }
    onSelectFile(file)
  }

  return (
    <div
      className={`rounded-xl border-2 border-dashed p-8 text-center transition ${
        isDragging
          ? 'border-blue-500 bg-blue-50'
          : 'border-slate-300 bg-white hover:border-slate-400'
      }`}
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) {
          setIsDragging(true)
        }
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setIsDragging(false)
        handleFile(event.dataTransfer.files?.[0])
      }}
    >
      <p className="mb-3 text-base font-medium text-slate-800">
        拖拽 Excel 文件到这里，或点击下方按钮选择
      </p>
      <p className="mb-5 text-sm text-slate-500">支持 .xlsx / .xls</p>
      <button
        type="button"
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        选择文件
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
    </div>
  )
}
