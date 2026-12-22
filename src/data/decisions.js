import { getLoan } from './loans'

/**
 * Underwriting decision actions available on the loan detail page.
 *
 * - `commentRequired`: the underwriter must enter a comment before confirming.
 * - `nextStatus`: loan status after the action (null = status unchanged).
 */
export const decisionConfig = {
  approve: {
    label: 'Approve',
    title: 'Approve loan',
    confirmLabel: 'Approve loan',
    description: 'This will mark the loan as Approved and move it out of the active pipeline.',
    commentLabel: 'Approval notes (optional)',
    commentRequired: false,
    nextStatus: 'approved',
    noteVerb: 'Approved',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  request_info: {
    label: 'Request More Info',
    title: 'Request more information',
    confirmLabel: 'Send request',
    description: 'Describe what the borrower or loan officer needs to provide. The loan stays in its current status.',
    commentLabel: 'What information is needed?',
    commentRequired: true,
    nextStatus: null,
    noteVerb: 'Requested more info',
    buttonClass: 'bg-indigo-700 hover:bg-indigo-800 text-white',
  },
  decline: {
    label: 'Decline',
    title: 'Decline loan',
    confirmLabel: 'Decline loan',
    description: 'This will mark the loan as Declined. This decision is final for this application.',
    commentLabel: 'Reason for decline',
    commentRequired: true,
    nextStatus: 'declined',
    noteVerb: 'Declined',
    buttonClass: 'bg-rose-600 hover:bg-rose-700 text-white',
  },
}

/** Loans in a terminal status can no longer be actioned. */
export function isFinalStatus(status) {
  return status === 'approved' || status === 'declined'
}

/**
 * Which actions are currently allowed for a loan.
 * - Final loans (approved / declined): nothing.
 * - Blocked loans (open stress-test error): cannot be approved, but can be
 *   declined or have more info requested.
 */
export function getAllowedActions(loan) {
  if (isFinalStatus(loan.status)) return []
  if (loan.status === 'blocked') return ['request_info', 'decline']
  return ['approve', 'request_info', 'decline']
}

/**
 * Apply a decision to a loan (mutates the in-memory data set) and log it
 * to the activity feed. Returns the updated loan, or throws on invalid input.
 */
export function recordDecision(loanId, action, comment, author = 'Diana Foster') {
  const cfg = decisionConfig[action]
  const loan = getLoan(loanId)
  if (!cfg) throw new Error(`Unknown decision action: ${action}`)
  if (!loan) throw new Error(`Loan not found: ${loanId}`)
  if (!getAllowedActions(loan).includes(action)) {
    throw new Error(`Action "${action}" is not allowed for a loan with status "${loan.status}"`)
  }

  const trimmed = (comment ?? '').trim()
  if (cfg.commentRequired && !trimmed) {
    throw new Error('A comment is required for this action')
  }

  const today = new Date().toISOString().slice(0, 10)
  const text = trimmed ? `${cfg.noteVerb}: ${trimmed}` : `${cfg.noteVerb}.`

  loan.notes.unshift({ date: today, author, text })
  loan.lastUpdated = today
  if (cfg.nextStatus) loan.status = cfg.nextStatus
  if (action === 'decline') loan.declineReason = trimmed

  return loan
}
