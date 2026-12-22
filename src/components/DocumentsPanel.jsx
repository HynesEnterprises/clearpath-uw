import { useRef, useState } from 'react'
import { Upload, FileText } from 'lucide-react'
import { docStatusConfig } from '../data/loans'
import {
  ACCEPT_ATTR,
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE,
  canUploadDocuments,
  formatFileSize,
  isOpenSlot,
  uploadDocument,
} from '../data/documents'

/**
 * Documents panel for the loan detail page: checklist of required documents
 * plus a drag-and-drop / browse upload area.
 *
 * - "Upload" next to a pending checklist item fulfils that item.
 * - The drop zone adds additional documents (multiple files allowed).
 *
 * `onUploaded(count)` is called after one or more files are stored so the
 * parent can re-render (the loan is mutated in memory).
 */
export default function DocumentsPanel({ loan, onUploaded }) {
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState([])
  const inputRef = useRef(null)
  const targetSlot = useRef(null) // checklist item the file picker was opened for (null = additional)

  const uploadsOpen = canUploadDocuments(loan)
  const documents = loan.documents ?? []

  function handleFiles(fileList, slotName = null) {
    const files = Array.from(fileList ?? [])
    if (files.length === 0) return
    // A checklist slot takes exactly one file
    const batch = slotName ? files.slice(0, 1) : files

    const newErrors = []
    let ok = 0
    for (const file of batch) {
      try {
        uploadDocument(loan.id, file, { slotName })
        ok += 1
      } catch (err) {
        newErrors.push(`${file.name}: ${err.message}`)
      }
    }
    setErrors(newErrors)
    if (ok > 0) onUploaded(ok)
  }

  function openPicker(slotName = null) {
    targetSlot.current = slotName
    inputRef.current?.click()
  }

  function onInputChange(e) {
    handleFiles(e.target.files, targetSlot.current)
    targetSlot.current = null
    e.target.value = '' // allow re-selecting the same file
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    if (!uploadsOpen) return
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-base font-semibold text-slate-900">Documents</h2>
        <span className="text-xs text-slate-400">
          {documents.filter(d => d.status === 'received').length} of {documents.length} received
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {documents.map((doc, i) => {
          const dCfg = docStatusConfig[doc.status]
          return (
            <div key={`${doc.name}-${i}`} className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex min-w-0 items-start gap-2.5">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                <div className="min-w-0">
                  <div className="text-sm text-slate-700 truncate">{doc.name}</div>
                  {doc.fileName && (
                    <div className="text-xs text-slate-400 truncate">
                      {doc.fileName} · {formatFileSize(doc.size)} · {doc.uploadedBy}, {doc.uploadedAt}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {uploadsOpen && isOpenSlot(doc) && (
                  <button
                    type="button"
                    onClick={() => openPicker(doc.name)}
                    aria-label={`Upload file for ${doc.name}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    <Upload className="h-3 w-3" /> Upload
                  </button>
                )}
                <span className={`text-xs font-medium ${dCfg?.color}`}>{dCfg?.label ?? doc.status}</span>
              </div>
            </div>
          )
        })}
        {documents.length === 0 && (
          <p className="py-4 text-sm text-slate-400">No documents on file yet.</p>
        )}
      </div>

      {uploadsOpen ? (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragEnter={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false) }}
          onDrop={onDrop}
          className={`rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
            dragging ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <Upload className="mx-auto h-5 w-5 text-slate-400" />
          <p className="mt-2 text-sm text-slate-600">
            Drag files here or{' '}
            <button
              type="button"
              onClick={() => openPicker(null)}
              className="font-medium text-indigo-600 hover:underline"
            >
              browse
            </button>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {ALLOWED_EXTENSIONS.map(e => e.toUpperCase()).join(', ')} · up to {formatFileSize(MAX_FILE_SIZE)} each
          </p>
        </div>
      ) : (
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-500">
          Uploads are closed — this loan has been {loan.status}.
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT_ATTR}
        onChange={onInputChange}
        className="hidden"
        data-testid="document-file-input"
      />

      {errors.length > 0 && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          <ul className="space-y-0.5">
            {errors.map((msg, i) => <li key={i}>{msg}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}
