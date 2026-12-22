import { useCallback, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, AlertTriangle, CheckCircle2, Clock, ExternalLink } from 'lucide-react'
import { getLoan, getUnderwriter, statusConfig, docStatusConfig } from '../data/loans'
import { decisionConfig, getAllowedActions, recordDecision } from '../data/decisions'
import DecisionModal from './DecisionModal'

// Display order of the decision buttons in the header
const actionOrder = ['request_info', 'decline', 'approve']

const actionButtonClass = {
  request_info: 'border border-slate-200 text-slate-600 hover:bg-slate-50',
  decline: 'border border-rose-200 text-rose-600 hover:bg-rose-50',
  approve: 'bg-indigo-700 text-white hover:bg-indigo-800',
}

export default function LoanDetail() {
  const { id } = useParams()
  const loan = getLoan(id)

  const [pendingAction, setPendingAction] = useState(null)
  const [modalError, setModalError] = useState(null)
  const [banner, setBanner] = useState(null)
  const [, setVersion] = useState(0) // bump to re-render after the in-memory loan is mutated

  const closeModal = useCallback(() => {
    setPendingAction(null)
    setModalError(null)
  }, [])

  if (!loan) {
    return (
      <div className="p-8 text-center text-slate-500">
        Loan <code className="font-mono">{id}</code> not found.{' '}
        <Link to="/queue" className="text-indigo-600 hover:underline">Back to queue</Link>
      </div>
    )
  }

  const uw = getUnderwriter(loan.assignedTo)
  const sCfg = statusConfig[loan.status]
  const allowed = getAllowedActions(loan)

  function handleConfirm(comment) {
    try {
      recordDecision(loan.id, pendingAction, comment)
      setBanner(`${decisionConfig[pendingAction].noteVerb} — ${loan.id}`)
      closeModal()
      setVersion(v => v + 1)
    } catch (err) {
      setModalError(err.message)
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <Link to="/queue" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Back to queue
      </Link>

      {banner && (
        <div
          role="status"
          className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {banner}
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono text-slate-400">{loan.id}</span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${sCfg?.color}`}>
                {sCfg?.label}
              </span>
              {loan.jiraTicket && (
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
                  {loan.jiraTicket}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-xl font-semibold text-slate-900">{loan.borrower}</h1>
            <p className="text-slate-500 text-sm">{loan.title}</p>
          </div>
          <div className="flex gap-2">
            {actionOrder.map(action => {
              if (allowed.includes(action)) {
                return (
                  <button
                    key={action}
                    type="button"
                    onClick={() => setPendingAction(action)}
                    className={`rounded-lg px-3 py-1.5 text-sm ${actionButtonClass[action]}`}
                  >
                    {decisionConfig[action].label}
                  </button>
                )
              }
              // Approve stays visible-but-disabled on blocked loans so the reason is clear
              if (action === 'approve' && loan.status === 'blocked') {
                return (
                  <button
                    key={action}
                    type="button"
                    disabled
                    title="Resolve the stress test error before approving"
                    className="rounded-lg bg-indigo-700 px-3 py-1.5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Blocked
                  </button>
                )
              }
              return null
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          <Field label="Borrower Contact"   value={loan.contact} />
          <Field label="Loan Amount"        value={`$${loan.amount.toLocaleString()}`} />
          <Field label="Term"               value={`${loan.term} months`} />
          <Field label="Interest Rate"      value={`${loan.rate}%`} />
          <Field label="Purpose"            value={loan.purpose} />
          <Field label="Assigned To"        value={uw?.name ?? loan.assignedTo} />
          <Field label="Submitted"          value={loan.submittedDate} />
          <Field label="Last Updated"       value={loan.lastUpdated} />
        </div>

        {loan.sfOpportunityName && (
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <ExternalLink className="h-3.5 w-3.5" />
            Salesforce: <span className="text-slate-600">{loan.sfOpportunityName}</span>
            <span className="ml-1 text-indigo-600">{loan.sfStage}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Financial Analysis */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Financial Analysis</h2>
          <div className="space-y-2">
            <FinRow label="Annual Revenue"       value={`$${loan.financials.annualRevenue.toLocaleString()}`} />
            <FinRow label="Net Operating Income" value={`$${loan.financials.netOperatingIncome.toLocaleString()}`} />
            <FinRow label="Annual Debt Service"  value={`$${loan.financials.annualDebtService.toLocaleString()}`} />
            <FinRow label="Global Cash Flow"     value={`$${loan.financials.globalCashFlow.toLocaleString()}`} />
            <div className="pt-2 mt-2 border-t border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-700">DSCR</span>
                <span className={`text-sm font-semibold ${loan.financials.dscr >= 1.25 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {loan.financials.dscr.toFixed(3)}x
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Minimum policy threshold: 1.25x</p>
            </div>
          </div>
        </div>

        {/* Collateral */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Collateral</h2>
          <div className="space-y-2">
            <FinRow label="Type"              value={loan.collateral.type} />
            <FinRow label="Address"           value={loan.collateral.address} />
            <FinRow label="Estimated Value"   value={`$${loan.collateral.estimatedValue.toLocaleString()}`} />
            <FinRow label="Loan Amount"       value={`$${loan.amount.toLocaleString()}`} />
            <div className="pt-2 mt-2 border-t border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-700">LTV Ratio</span>
                <span className={`text-sm font-semibold ${loan.collateral.ltv <= 80 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {loan.collateral.ltv}%
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Maximum policy LTV: 80%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stress Test Module */}
      <div className={`rounded-xl border p-6 space-y-4 ${
        loan.stressTestStatus === 'error'
          ? 'border-rose-200 bg-rose-50'
          : loan.stressTestStatus === 'passed'
          ? 'border-emerald-200 bg-emerald-50'
          : 'border-slate-200 bg-white'
      }`}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Stress Test Module</h2>
          {loan.stressTestStatus === 'error' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
              <AlertTriangle className="h-3.5 w-3.5" /> {loan.stressTestError}
            </span>
          )}
          {loan.stressTestStatus === 'passed' && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> All scenarios passed
            </span>
          )}
          {loan.stressTestStatus === 'pending' && (
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-400">
              <Clock className="h-4 w-4" /> Not yet run
            </span>
          )}
        </div>

        {loan.stressTestStatus === 'error' && (
          <div className="rounded-lg border border-rose-200 bg-white p-4">
            <p className="text-sm font-mono font-medium text-rose-800">{loan.stressTestError}: Geographic region lookup failed</p>
            <p className="mt-2 text-sm text-rose-700">{loan.stressTestErrorDetail}</p>
            {loan.jiraTicket && (
              <p className="mt-3 text-xs text-rose-600">
                Engineering ticket: <span className="font-mono font-medium">{loan.jiraTicket}</span>
                {' '}— Stress test module throws ERR-CLT-4420 for loans with North Bay collateral
              </p>
            )}
          </div>
        )}

        {loan.stressTestStatus === 'passed' && (
          <div className="grid grid-cols-3 gap-3">
            {['Rate +200bps', 'NOI −15%', 'Combined'].map(scenario => (
              <div key={scenario} className="rounded-lg border border-emerald-200 bg-white p-3 text-center">
                <div className="text-xs text-slate-500 mb-1">{scenario}</div>
                <div className="text-sm font-semibold text-emerald-700">Pass</div>
              </div>
            ))}
          </div>
        )}

        {loan.stressTestStatus === 'pending' && (
          <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
            Run Stress Test
          </button>
        )}
      </div>

      {/* Documents */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Documents</h2>
        <div className="divide-y divide-slate-100">
          {loan.documents?.map((doc, i) => {
            const dCfg = docStatusConfig[doc.status]
            return (
              <div key={i} className="flex items-center justify-between py-2.5">
                <span className="text-sm text-slate-700">{doc.name}</span>
                <span className={`text-xs font-medium ${dCfg?.color}`}>{dCfg?.label ?? doc.status}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Activity */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 mb-4">Activity</h2>
        <div className="space-y-4">
          {loan.notes.map((note, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-600 shrink-0">
                  {note.author.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                {i < loan.notes.length - 1 && <div className="mt-1 flex-1 w-px bg-slate-100" />}
              </div>
              <div className="pb-4 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-slate-900">{note.author}</span>
                  <span className="text-xs text-slate-400">{note.date}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{note.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {loan.declineReason && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-700">Decline Reason</p>
          <p className="mt-1 text-sm text-slate-600">{loan.declineReason}</p>
        </div>
      )}

      {pendingAction && (
        <DecisionModal
          action={pendingAction}
          loan={loan}
          error={modalError}
          onCancel={closeModal}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  )
}

function Field({ label, value }) {
  return (
    <div>
      <div className="text-xs text-slate-400 mb-0.5">{label}</div>
      <div className="text-sm font-medium text-slate-900">{value ?? '—'}</div>
    </div>
  )
}

function FinRow({ label, value }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-900">{value}</span>
    </div>
  )
}
