import { NavLink } from 'react-router-dom'
import { LayoutDashboard, FolderOpen, CheckSquare, BarChart3, Settings } from 'lucide-react'
import clsx from 'clsx'

const nav = [
  { to: '/',        label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/queue',   label: 'Loan Queue',   icon: FolderOpen },
  { to: '/reports', label: 'Reports',      icon: BarChart3 },
]

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-60 flex-col border-r border-slate-200 bg-white shrink-0">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-100">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700">
          <CheckSquare className="h-4 w-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-900 leading-tight">ClearPath UW</div>
          <div className="text-xs text-slate-500">Commercial Underwriting</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-700 text-sm font-semibold text-white">
            DF
          </div>
          <div>
            <div className="text-sm font-medium text-slate-900">Diana Foster</div>
            <div className="text-xs text-slate-500">Senior Underwriter</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
