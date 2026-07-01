import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, TYPES_INTERVENTION } from '../lib/supabase'
import { Button, Input, Select, Card, Spinner, Badge, etatTone } from '../components/ui'
import { exportToExcel, RAPPORT_COLUMNS } from '../lib/exportExcel'

export default function RapportsList() {
  const [loading, setLoading] = useState(true)
  const [rapports, setRapports] = useState([])
  const [equipements, setEquipements] = useState([])
  const [techniciens, setTechniciens] = useState([])

  const [q, setQ] = useState('')
  const [fEquip, setFEquip] = useState('')
  const [fType, setFType] = useState('')
  const [fTech, setFTech] = useState('')
  const [fDu, setFDu] = useState('')
  const [fAu, setFAu] = useState('')
  const [showArchived, setShowArchived] = useState(false)

  useEffect(() => {
    (async () => {
      const [{ data: rap }, { data: eq }] = await Promise.all([
        supabase.from('rapports').select('*').order('date_intervention', { ascending: false }),
        supabase.from('equipements').select('id, nom').order('nom'),
      ])
      setRapports(rap || [])
      setEquipements(eq || [])
      setTechniciens([...new Set((rap || []).map((r) => r.technicien_nom).filter(Boolean))].sort())
      setLoading(false)
    })()
  }, [])

  const filtered = useMemo(() => {
    return rapports.filter((r) => {
      if (!showArchived && r.archive) return false
      if (fEquip && r.equipement_id !== fEquip && r.equipement_nom !== fEquip) return false
      if (fType && r.type_intervention !== fType) return false
      if (fTech && r.technicien_nom !== fTech) return false
      if (fDu && r.date_intervention < fDu) return false
      if (fAu && r.date_intervention > fAu) return false
      if (q) {
        const hay = [r.numero_rapport, r.equipement_nom, r.equipement_numero_serie, r.technicien_nom, r.motif]
          .join(' ').toLowerCase()
        if (!hay.includes(q.toLowerCase())) return false
      }
      return true
    })
  }, [rapports, q, fEquip, fType, fTech, fDu, fAu, showArchived])

  function resetFilters() {
    setQ(''); setFEquip(''); setFType(''); setFTech(''); setFDu(''); setFAu(''); setShowArchived(false)
  }

  function handleExport() {
    exportToExcel({
      filename: `rapports_${new Date().toISOString().slice(0, 10)}.xlsx`,
      rows: filtered,
      columns: RAPPORT_COLUMNS,
    })
  }

  if (loading) return <div className="p-6"><Spinner /></div>

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Rapports</h1>
          <p className="text-sm text-steel/70">{filtered.length} rapport(s) affiché(s)</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>⬇ Exporter Excel</Button>
          <Link to="/rapports/nouveau"><Button>＋ Nouveau rapport</Button></Link>
        </div>
      </div>

      {/* Filtres */}
      <Card className="mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
          <Input placeholder="Recherche libre…" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select value={fEquip} onChange={(e) => setFEquip(e.target.value)}>
            <option value="">Tous les équipements</option>
            {equipements.map((eq) => <option key={eq.id} value={eq.id}>{eq.nom}</option>)}
          </Select>
          <Select value={fType} onChange={(e) => setFType(e.target.value)}>
            <option value="">Tous les types</option>
            {TYPES_INTERVENTION.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Select value={fTech} onChange={(e) => setFTech(e.target.value)}>
            <option value="">Tous les techniciens</option>
            {techniciens.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <div>
            <span className="mb-1 block text-xs text-steel/60">Du</span>
            <Input type="date" value={fDu} onChange={(e) => setFDu(e.target.value)} />
          </div>
          <div>
            <span className="mb-1 block text-xs text-steel/60">Au</span>
            <Input type="date" value={fAu} onChange={(e) => setFAu(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 self-end text-sm text-steel">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Inclure les archivés
          </label>
          <div className="self-end">
            <Button variant="ghost" onClick={resetFilters}>Réinitialiser</Button>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs uppercase tracking-wide text-steel/70">
              <tr>
                <th className="px-4 py-3">N° / Date</th>
                <th className="px-4 py-3">Équipement</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Technicien</th>
                <th className="px-4 py-3">État</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-steel/60">
                  Aucun rapport ne correspond aux filtres.
                </td></tr>
              ) : filtered.map((r) => (
                <tr key={r.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs text-teal">{r.numero_rapport}</div>
                    <div className="text-xs text-steel/60">{r.date_intervention}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-ink">{r.equipement_nom || '—'}</div>
                    <div className="text-xs text-steel/60">{r.equipement_numero_serie}</div>
                  </td>
                  <td className="px-4 py-3 text-steel">{r.type_intervention}</td>
                  <td className="px-4 py-3 text-steel">{r.technicien_nom || '—'}</td>
                  <td className="px-4 py-3">
                    {r.etat_apres ? <Badge tone={etatTone(r.etat_apres)}>{r.etat_apres}</Badge> : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/rapports/${r.id}`} className="text-sm font-semibold text-teal hover:underline">
                      Ouvrir →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
