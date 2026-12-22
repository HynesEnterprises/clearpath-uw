import { loans, statusConfig } from '../data/loans'

export default function Reports() {
  const active = loans.filter(l => !['approved', 'declined'].includes(l.status))
  const totalPipeline = active.reduce((s, l) => s + l.amount, 0)
  const avgDscr = loans.reduce((s, l) => s + l.financials.dscr, 0) / loans.length

  const byStatus = Object.entries(statusConfig).map(([key, cfg]) => ({
    key, label: cfg.label,
    count: loans.filter(l => l.status === key).length,
  }))

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-500">Diana Foster · December 2026</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pipeline by borrower */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Pipeline by Borrower</h2>
          <div className="space-y-3">
            {[...loans].sort((a, b) => b.amount - a.amount).map(l => (
              <div key={l.id} className="flex items-center gap-3">
                <div className="w-36 shrink-0 text-xs text-slate-600 truncate">{l.borrower.split(' ').slice(0, 2).join(' ')}</div>
                <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: `${(l.amount / 7500000) * 100}%` }} />
                </div>
                <div className="w-20 shrink-0 text-right text-xs font-medium text-slate-700">
                  ${(l.amount / 1_000_000).toFixed(1)}M
                </div>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-100 flex justify-between text-sm">
            <span className="text-slate-500">Total active pipeline</span>
            <span className="font-semibold">${(totalPipeline / 1_000_000).toFixed(1)}M</span>
          </div>
        </div>

        {/* Cases by status */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Cases by Status</h2>
          <div className="space-y-2">
            {byStatus.filter(s => s.count > 0).map(s => (
              <div key={s.key} className="flex items-center justify-between py-1">
                <span className="text-sm text-slate-600">{s.label}</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${(s.count / loans.length) * 100}%` }} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 w-4 text-right">{s.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Summary</h2>
          {[
            { label: 'Total cases',          value: loans.length },
            { label: 'Active pipeline',      value: `$${(totalPipeline / 1_000_000).toFixed(1)}M` },
            { label: 'Average DSCR',         value: `${avgDscr.toFixed(3)}x` },
            { label: 'Blocked (open bugs)',  value: loans.filter(l => l.status === 'blocked').length },
            { label: 'Approved this month',  value: loans.filter(l => l.status === 'approved').length },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-slate-500">{label}</span>
              <span className="font-medium text-slate-900">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
