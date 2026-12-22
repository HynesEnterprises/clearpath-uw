import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import LoanQueue from './components/LoanQueue'
import LoanDetail from './components/LoanDetail'
import Reports from './components/Reports'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/queue"      element={<LoanQueue />} />
            <Route path="/loans/:id"  element={<LoanDetail />} />
            <Route path="/reports"    element={<Reports />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
