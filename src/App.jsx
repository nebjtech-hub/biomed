import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import { Spinner } from './components/ui'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import RapportsList from './pages/RapportsList'
import RapportForm from './pages/RapportForm'
import RapportDetail from './pages/RapportDetail'
import Equipements from './pages/Equipements'
import Admin from './pages/Admin'

function Protected({ children, adminOnly }) {
  const { user, loading, isAdmin } = useAuth()
  if (loading) return <div className="flex min-h-screen items-center justify-center"><Spinner /></div>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />
  return <Layout>{children}</Layout>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Protected><Dashboard /></Protected>} />
          <Route path="/rapports" element={<Protected><RapportsList /></Protected>} />
          <Route path="/rapports/nouveau" element={<Protected><RapportForm /></Protected>} />
          <Route path="/rapports/:id" element={<Protected><RapportDetail /></Protected>} />
          <Route path="/rapports/:id/modifier" element={<Protected><RapportForm /></Protected>} />
          <Route path="/equipements" element={<Protected><Equipements /></Protected>} />
          <Route path="/admin" element={<Protected adminOnly><Admin /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
