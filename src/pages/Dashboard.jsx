import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Card, Spinner, Badge, etatTone } from '../components/ui'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [recents, setRecents] = useState([])

  useEffect(() => {
    (async () => {
      const { data: rapports } = await supabase
        .from('rapports')
        .select('id, numero_rapport, date_intervention, type_intervention, equipement_nom, etat_apres, technicien_nom')
        .order('cree_le', { ascending: false })

      const { count: nbEquip } = await supabase
        .from('equipements')
        .select('id', { count: 'exact', head: true })

      const all = rapports || []
      const horsService = all.filter((r) => r.etat_apres === 'Hors service').length
      const byType = {}
      all.forEach((r) => { byType[r.type_intervention] = (byType[r.type_intervention] || 0) + 1 })

      setStats({
        total: all.length,
        equipements: nbEquip || 0,
        horsService,
        byType,
      })
      setRecents(all.slice(0, 6))
      setLoading(false)
    })()
  }, [])

  if (loading) return <div className="p-6"><Spinner /></div>

  const kpis = [
    { label: 'Rapports enregistrés', value: stats.total, tone: 'text-teal-dark' },
    { label: 'Équipements suivis', value: stats.equipements, tone: 'text-sky-dark' },
    { label: 'Équipements hors service', value: stats.horsService, tone: 'text-rust' },
  ]

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Tableau de bord</h1>
        <p className="text-sm text-steel/70">Vue d'ensemble des interventions de maintenance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <Card key={k.label} className="p-5">
            <div className={`text-3xl font-bold ${k.tone}`}>{k.value}</div>
            <div className="mt-1 text-sm text-steel/70">{k.label}</div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-ink">Derniers rapports</h2>
            <Link to="/rapports" className="text-sm font-semibold text-teal hover:underline">
              Tout voir →
            </Link>
          </div>
          {recents.length === 0 ? (
            <p className="py-6 text-center text-sm text-steel/60">
              Aucun rapport pour le moment. <Link to="/rapports/nouveau" className="text-teal">Créer le premier</Link>.
            </p>
          ) : (
            <div className="divide-y divide-line">
              {recents.map((r) => (
                <Link
                  key={r.id}
                  to={`/rapports/${r.id}`}
                  className="flex items-center justify-between py-3 hover:bg-paper/60"
                >
                  <div>
                    <div className="font-mono text-xs text-teal">{r.numero_rapport}</div>
                    <div className="text-sm font-medium text-ink">{r.equipement_nom || '—'}</div>
                    <div className="text-xs text-steel/60">
                      {r.type_intervention} · {r.date_intervention}
                    </div>
                  </div>
                  {r.etat_apres && <Badge tone={etatTone(r.etat_apres)}>{r.etat_apres}</Badge>}
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-ink">Par type d'intervention</h2>
          {Object.keys(stats.byType).length === 0 ? (
            <p className="text-sm text-steel/60">Aucune donnée.</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(stats.byType)
                .sort((a, b) => b[1] - a[1])
                .map(([type, n]) => {
                  const pct = Math.round((n / stats.total) * 100)
                  return (
                    <div key={type}>
                      <div className="flex justify-between text-xs text-steel/70">
                        <span>{type}</span>
                        <span className="font-semibold">{n}</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-line">
                        <div className="h-2 rounded-full brand-gradient" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
