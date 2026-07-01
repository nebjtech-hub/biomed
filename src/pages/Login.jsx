import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button, Field, Input } from '../components/ui'
import Logo from '../components/Logo'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [pwd, setPwd] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await login(email, pwd)
    setBusy(false)
    if (res.error) setError(res.error)
    else navigate('/')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo height={56} />
          <h1 className="mt-4 text-xl font-bold text-ink">Maintenance des automates</h1>
          <p className="mt-1 text-sm text-steel">Connexion au système de rapports</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-xl border border-line bg-white p-6 shadow-lg">
          <Field label="Adresse e-mail" required>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@centre.local"
              autoComplete="username"
              required
            />
          </Field>
          <Field label="Mot de passe" required>
            <Input
              type="password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </Field>

          {error && (
            <div className="rounded-lg bg-rust/10 px-3 py-2 text-sm text-rust">{error}</div>
          )}

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? 'Connexion…' : 'Se connecter'}
          </Button>

          <div className="rounded-lg bg-paper px-3 py-2 text-xs text-steel">
            <div className="font-semibold text-ink">Comptes de démonstration</div>
            <div>admin@labo.local · Admin@2025</div>
            <div>technicien@labo.local · Tech@2025</div>
          </div>
        </form>

        <p className="mt-4 text-center text-xs text-steel/60">© Centre Diagnostic</p>
      </div>
    </div>
  )
}
