import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, MessageSquareMore, XCircle, X } from 'lucide-react'
import { decisionConfig } from '../data/decisions'

const icons = {
  approve: CheckCircle2,
  request_info: MessageSquareMore,
  decline: XCircle,
}

const iconClasses = {
  approve: 'bg-emerald-50 text-emerald-600',
  request_info: 'bg-amber-50 text-amber-600',
  decline: 'bg-rose-50 text-rose-600',
}

/**
 * Confirmation modal for underwriting decisions (approve / request info / decline).
 * Request Info and Decline require a comment; Approve has an optional comment.
 */
export default function DecisionModal({ action, loan, error, onCancel, onConfirm }) {
  const [comment, setComment] = useState('')
  const textareaRef = useRef(null)
  const cfg = decisionConfig[action]
  const Icon = icons[action]

  // Escape closes the modal; focus the comment box on open
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onCancel() }
    document.addEventListener('keydown', onKey)
    textareaRef.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [onCancel])

  const trimmed = comment.trim()
  const canConfirm = !cfg.commentRequired || trimmed.length > 0

  function submit(e) {
    e.preventDefault()
    if (canConfirm) onConfirm(trimmed)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={e => { if (e.target === e.currentTarget) onCancel() }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="decision-modal-title"
        onSubmit={submit}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`rounded-lg p-2.5 ${iconClasses[action]}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h2 id="decision-modal-title" className="text-base font-semibold text-slate-900">
                {cfg.title}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">{cfg.description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <div className="text-xs font-mono text-slate-400">{loan.id}</div>
          <div className="font-medium text-slate-900">{loan.borrower}</div>
          <div className="text-xs text-slate-500">${loan.amount.toLocaleString()} · {loan.title}</div>
        </div>

        <div>
          <label htmlFor="decision-comment" className="block text-sm font-medium text-slate-700">
            {cfg.commentLabel}
            {cfg.commentRequired && <span className="text-rose-500"> *</span>}
          </label>
          <textarea
            id="decision-comment"
            ref={textareaRef}
            rows={4}
            value={comment}
            onChange={e => setComment(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-rose-600">{error}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canConfirm}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${cfg.buttonClass}`}
          >
            {cfg.confirmLabel}
          </button>
        </div>
      </form>
    </div>
  )
}
