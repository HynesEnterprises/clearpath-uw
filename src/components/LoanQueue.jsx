import { Link, useSearchParams } from 'react-router-dom'
import { FolderOpen, DollarSign, Activity, AlertTriangle } from 'lucide-react'
import { loans, statusConfig, getUnderwriter } from '../data/loans'
import StatCard from './StatCard'

function formatMillions(n) {
  return `$${(n / 1_000_000).toFixed(1)}M`
}

export default function LoanQueue() {
  const [params, setParams] = useSearchParams()
  const rawFilter = params.get('status') ?? 'all'
  // Fall back to "all" if the URL contains an unknown status value
  const filter = rawFilter === 'all' || statusConfig[rawFilter] ? rawFilter : 'all'

  const filtered = filter === 'all' ? loans : loans.filter(l => l.status === filter)

  // KPI values — recalculated for whichever tab is selected
  const totalAmount = filtered.reduce((s, l) => s + l.amount, 0)
  const avgDscr = filtered.length
    ? filtered.reduce((s, l) => s + l.financials.dscr, 0) / filtered.length
    : null
  const stressIssues = filtered.filter(l => l.stressTestStatus === 'error').length
  const scopeLabel = filter === 'all' ? 'all loans' : statusConfig[filter].label.toLowerCase()

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Loan Queue</h1>
        <p className="mt-1 text-sm text-slate-500">{filtered.length} loan{filtered.length !== 1 ? 's' : ''} shown</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Loans"
          value={filtered.length}
          sub={scopeLabel}
          icon={FolderOpen}
          iconClass="bg-sky-50 text-sky-600"
        />
        <StatCard
          label="Total Amount"
          value={formatMillions(totalAmount)}
          sub="requested"
          icon={DollarSign}
          iconClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Avg DSCR"
          value={avgDscr === null ? '—' : `${avgDscr.toFixed(2)}x`}
          sub="policy min 1.25x"
          icon={Activity}
          iconClass="bg-violet-50 text-violet-600"
        />
        <StatCard
          label="Stress Test Issues"
          value={stressIssues}
          sub={stressIssues === 1 ? 'loan with error' : 'loans with errors'}
          icon={AlertTriangle}
          iconClass={stressIssues > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'}
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 border-b border-slate-200" role="tablist" aria-label="Filter loans by status">
        {[['all', 'All'], ...Object.entries(statusConfig).map(([k, v]) => [k, v.label])].map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={filter === key}
            onClick={() => setParams(key === 'all' ? {} : { status: key })}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              filter === key
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {label}
            <span className="ml-1.5 text-xs text-slate-400">
              {key === 'all' ? loans.length : loans.filter(l => l.status === key).length}
            </span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-4 py-3 text-left font-medium text-slate-500">Loan / Borrower</th>
              <th className="px-4 py-3 text-left font-medium text-slate-500">Purpose</th>
              <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
              <th className="px-4 py-3 text-left font-medium text-slate-500">Stress Test</th>
              <th className="px-4 py-3 text-left font-medium text-slate-500">Underwriter</th>
              <th className="px-4 py-3 text-right font-medium text-slate-500">Amount</th>
              <th className="px-4 py-3 text-left font-medium text-slate-500">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">
                  No loans with this status.
                </td>
              </tr>
            )}
            {filtered.map(l => {
              const sCfg = statusConfig[l.status]
              const uw = getUnderwriter(l.assignedTo)
              return (
                <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/loans/${l.id}`} className="group">
                      <div className="text-xs font-mono text-slate-400">{l.id}</div>
                      <div className="mt-0.5 font-medium text-slate-900 group-hover:text-indigo-700 max-w-xs leading-snug">
                        {l.borrower}
                      </div>
                      <div className="text-xs text-slate-400 truncate max-w-xs">{l.title}</div>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs max-w-[180px] leading-snug">{l.purpose}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${sCfg?.color}`}>
                      {sCfg?.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {l.stressTestStatus === 'error' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        {l.stressTestError}
                      </span>
                    )}
                    {l.stressTestStatus === 'passed' && (
                      <span className="text-xs text-emerald-600 font-medium">✓ Passed</span>
                    )}
                    {l.stressTestStatus === 'pending' && (
                      <span className="text-xs text-slate-400">Pending</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{uw?.name ?? l.assignedTo}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-700">
                    ${l.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{l.lastUpdated}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
