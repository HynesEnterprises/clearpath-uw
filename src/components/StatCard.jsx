import { Link } from 'react-router-dom'

/**
 * KPI card used on the Dashboard and Loan Queue pages.
 * If `to` is provided the whole card becomes a link.
 */
export default function StatCard({ label, value, sub, icon: Icon, iconClass, to }) {
  const body = (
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
  )

  const base = 'block rounded-xl border border-slate-200 bg-white p-5'

  if (to) {
    return (
      <Link to={to} className={`${base} transition-colors hover:border-indigo-300 hover:bg-slate-50`}>
        {body}
      </Link>
    )
  }

  return <div className={base}>{body}</div>
}
