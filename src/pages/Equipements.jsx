import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Button, Field, Input, Select, Card, Spinner } from '../components/ui'

export default function Equipements() {
  const { canEdit } = useAuth()
  const [equipements, setEquipements] = useState([])
  const [services, setServices] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // object or null
  const [form, setForm] = useState({ nom: '', marque: '', modele: '', numero_serie: '', service_id: '' })

  async function load() {
    const [{ data: eq }, { data: sv }, { data: rap }] = await Promise.all([
      supabase.from('equipements').select('*').order('nom'),
      supabase.from('services').select('*').order('nom'),
      supabase.from('rapports').select('equipement_id'),
    ])
    setEquipements(eq || [])
    setServices(sv || [])
    const c = {}
    ;(rap || []).forEach((r) => { if (r.equipement_id) c[r.equipement_id] = (c[r.equipement_id] || 0) + 1 })
    setCounts(c)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function startNew() {
    setEditing('new')
    setForm({ nom: '', marque: '', modele: '', numero_serie: '', service_id: '' })
  }
  function startEdit(eq) {
    setEditing(eq.id)
    setForm({ nom: eq.nom || '', marque: eq.marque || '', modele: eq.modele || '',
      numero_serie: eq.numero_serie || '', service_id: eq.service_id || '' })
  }

  async function save(e) {
    e.preventDefault()
    const payload = { ...form, service_id: form.service_id || null }
    if (editing === 'new') await supabase.from('equipements').insert(payload)
    else await supabase.from('equipements').update(payload).eq('id', editing)
    setEditing(null)
    load()
  }

  async function remove(id) {
    if (!confirm('Supprimer cet équipement ? Les rapports liés seront conservés.')) return
    await supabase.from('equipements').delete().eq('id', id)
    load()
  }

  if (loading) return <div className="p-6"><Spinner /></div>

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Équipements</h1>
          <p className="text-sm text-steel/70">{equipements.length} automate(s) suivi(s)</p>
        </div>
        {canEdit && <Button onClick={startNew}>＋ Ajouter un équipement</Button>}
      </div>

      {editing && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">
            {editing === 'new' ? 'Nouvel équipement' : 'Modifier l\'équipement'}
          </h2>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom" required>
              <Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
            </Field>
            <Field label="Service">
              <Select value={form.service_id} onChange={(e) => setForm({ ...form, service_id: e.target.value })}>
                <option value="">—</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
              </Select>
            </Field>
            <Field label="Marque">
              <Input value={form.marque} onChange={(e) => setForm({ ...form, marque: e.target.value })} />
            </Field>
            <Field label="Modèle">
              <Input value={form.modele} onChange={(e) => setForm({ ...form, modele: e.target.value })} />
            </Field>
            <Field label="Numéro de série">
              <Input value={form.numero_serie} onChange={(e) => setForm({ ...form, numero_serie: e.target.value })} />
            </Field>
            <div className="flex items-end gap-2">
              <Button type="submit">Enregistrer</Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs uppercase tracking-wide text-steel/70">
              <tr>
                <th className="px-4 py-3">Équipement</th>
                <th className="px-4 py-3">Marque / Modèle</th>
                <th className="px-4 py-3">N° série</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Rapports</th>
                {canEdit && <th className="px-4 py-3"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {equipements.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-steel/60">Aucun équipement.</td></tr>
              ) : equipements.map((eq) => (
                <tr key={eq.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3 font-medium text-ink">{eq.nom}</td>
                  <td className="px-4 py-3 text-steel">{[eq.marque, eq.modele].filter(Boolean).join(' / ') || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-steel">{eq.numero_serie || '—'}</td>
                  <td className="px-4 py-3 text-steel">{services.find((s) => s.id === eq.service_id)?.nom || '—'}</td>
                  <td className="px-4 py-3">
                    <Link to={`/rapports?equipement=${eq.id}`} className="text-teal hover:underline">
                      {counts[eq.id] || 0}
                    </Link>
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => startEdit(eq)} className="mr-3 text-sm text-teal hover:underline">Modifier</button>
                      <button onClick={() => remove(eq.id)} className="text-sm text-rust hover:underline">Suppr.</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
