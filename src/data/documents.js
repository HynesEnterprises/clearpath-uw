import { getLoan } from './loans'
import { isFinalStatus } from './decisions'

/**
 * Document upload rules and in-memory persistence for the loan detail page.
 * (Like decisions.js, this mutates the in-memory data set — there is no backend yet.
 * Only file metadata is stored, not file contents.)
 */

export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB
export const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'xlsx', 'csv', 'png', 'jpg', 'jpeg']
export const ACCEPT_ATTR = ALLOWED_EXTENSIONS.map(e => `.${e}`).join(',')

/** Document slots in these statuses are still waiting on a file from the underwriter. */
const UPLOADABLE_SLOT_STATUSES = ['pending']

function getExtension(filename) {
  const idx = filename.lastIndexOf('.')
  return idx === -1 ? '' : filename.slice(idx + 1).toLowerCase()
}

export function formatFileSize(bytes) {
  if (bytes == null) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Documents can be added to any loan that has not reached a final decision. */
export function canUploadDocuments(loan) {
  return !isFinalStatus(loan.status)
}

/** True if this document entry is an open slot that an upload can fulfil. */
export function isOpenSlot(doc) {
  return UPLOADABLE_SLOT_STATUSES.includes(doc.status)
}

/** Returns an error message string if the file is not acceptable, otherwise null. */
export function validateFile(file) {
  if (!file || !file.name) return 'Invalid file.'
  const ext = getExtension(file.name)
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `Unsupported file type. Allowed: ${ALLOWED_EXTENSIONS.map(e => e.toUpperCase()).join(', ')}.`
  }
  if (file.size === 0) return 'File is empty.'
  if (file.size > MAX_FILE_SIZE) {
    return `File is too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`
  }
  return null
}

/**
 * Attach an uploaded file to a loan and log it to the activity feed.
 *
 * - With `slotName`: fulfils an open (pending) document slot with that name.
 * - Without: adds a new "additional" document.
 *
 * Returns the resulting document entry; throws an Error with a user-facing
 * message on invalid input.
 */
export function uploadDocument(loanId, file, { slotName = null, author = 'Diana Foster' } = {}) {
  const loan = getLoan(loanId)
  if (!loan) throw new Error(`Loan not found: ${loanId}`)
  if (!canUploadDocuments(loan)) {
    throw new Error(`Documents can no longer be added to a ${loan.status} loan.`)
  }

  const problem = validateFile(file)
  if (problem) throw new Error(problem)

  if (!loan.documents) loan.documents = []
  const lowerName = file.name.toLowerCase()
  const duplicate = loan.documents.some(d => d.fileName?.toLowerCase() === lowerName)
  if (duplicate) throw new Error('A file with this name has already been uploaded.')

  const today = new Date().toISOString().slice(0, 10)
  const meta = { fileName: file.name, size: file.size, uploadedAt: today, uploadedBy: author, status: 'received' }

  let doc
  if (slotName) {
    doc = loan.documents.find(d => d.name === slotName && isOpenSlot(d))
    if (!doc) throw new Error(`"${slotName}" is not waiting for a file.`)
    Object.assign(doc, meta)
  } else {
    doc = { name: file.name, ...meta }
    loan.documents.push(doc)
  }

  const text = slotName ? `Uploaded "${file.name}" for ${slotName}.` : `Uploaded document "${file.name}".`
  loan.notes.unshift({ date: today, author, text })
  loan.lastUpdated = today

  return doc
}
