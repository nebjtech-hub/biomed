import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem('maint_user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { /* ignore */ }
    }
    setLoading(false)
  }, [])

  async function login(email, motDePasse) {
    const { data, error } = await supabase
      .from('utilisateurs')
      .select('id, email, nom_complet, role, actif, mot_de_passe')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle()

    if (error) return { error: "Erreur de connexion au serveur." }
    if (!data) return { error: "Identifiants incorrects." }
    if (!data.actif) return { error: "Ce compte est désactivé." }
    if (data.mot_de_passe !== motDePasse) return { error: "Identifiants incorrects." }

    const u = { id: data.id, email: data.email, nom_complet: data.nom_complet, role: data.role }
    setUser(u)
    sessionStorage.setItem('maint_user', JSON.stringify(u))
    return { user: u }
  }

  function logout() {
    setUser(null)
    sessionStorage.removeItem('maint_user')
  }

  const value = {
    user,
    loading,
    login,
    logout,
    isAdmin: user?.role === 'admin',
    canEdit: ['admin', 'technicien', 'responsable'].includes(user?.role),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
