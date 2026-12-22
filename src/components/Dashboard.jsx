import { Link } from 'react-router-dom'
import { AlertTriangle, Clock, CheckCircle2, TrendingUp } from 'lucide-react'
import { loans, statusConfig, stressTestConfig } from '../data/loans'

function StatCard({ label, value, sub, icon: Icon, iconClass }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        <div className={`rounded-lg p-2.5 ${iconClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const active  = loans.filter(l => !['approved', 'declined'].includes(l.status))
  const blocked = loans.filter(l => l.status === 'blocked')
  const pipeline = active.reduce((s, l) => s + l.amount, 0)
  const inReview = loans.filter(l => l.status === 'in_review')

  const recent = [...loans].sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated)).slice(0, 5)

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back, Diana. Your underwriting queue for December 2026.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active Cases"    value={active.length}  sub="in queue"           icon={Clock}         iconClass="bg-sky-50 text-sky-600" />
        <StatCard label="Blocked"         value={blocked.length} sub="require attention"  icon={AlertTriangle} iconClass="bg-rose-50 text-rose-600" />
        <StatCard label="In Review"       value={inReview.length} sub="being processed"   icon={CheckCircle2}  iconClass="bg-violet-50 text-violet-600" />
        <StatCard
          label="Active Pipeline"
          value={`$${(pipeline / 1_000_000).toFixed(1)}M`}
          sub="under review"
          icon={TrendingUp}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Blocked alert */}
      {blocked.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-rose-900">
                {blocked.length} loan{blocked.length > 1 ? 's' : ''} blocked — engineering issue open
              </p>
              {blocked.map(l => (
                <div key={l.id} className="mt-2">
                  <Link to={`/loans/${l.id}`} className="text-sm text-rose-700 hover:underline font-medium">
                    {l.id} — {l.borrower}
                  </Link>
                  <p className="text-xs text-rose-600 mt-0.5">
                    Stress test error: <code className="font-mono">{l.stressTestError}</code>
                    {l.jiraTicket && (
                      <span className="ml-2">
                        · Jira: <span className="font-mono">{l.jiraTicket}</span>
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent cases */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 mb-3">Recent Activity</h2>
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
          {recent.map(l => {
            const sCfg = statusConfig[l.status]
            const stCfg = stressTestConfig[l.stressTestStatus]
            const latestNote = l.notes[0]
            return (
              <Link
                key={l.id}
                to={`/loans/${l.id}`}
                className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-slate-400">{l.id}</span>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${sCfg?.color}`}>
                      {sCfg?.label}
                    </span>
                    <span className={`text-xs font-medium ${stCfg?.color}`}>
                      Stress: {stCfg?.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-slate-900 truncate">{l.borrower} — {l.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {latestNote?.author} · {latestNote?.date}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-medium text-slate-700">
                  ${l.amount.toLocaleString()}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
