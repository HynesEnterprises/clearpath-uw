import { Link, useSearchParams } from 'react-router-dom'
import { loans, statusConfig, getUnderwriter } from '../data/loans'

export default function LoanQueue() {
  const [params, setParams] = useSearchParams()
  const filter = params.get('status') ?? 'all'

  const filtered = filter === 'all' ? loans : loans.filter(l => l.status === filter)

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Loan Queue</h1>
        <p className="mt-1 text-sm text-slate-500">{filtered.length} loan{filtered.length !== 1 ? 's' : ''} shown</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {[['all', 'All'], ...Object.entries(statusConfig).map(([k, v]) => [k, v.label])].map(([key, label]) => (
          <button
            key={key}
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
