import { useEffect, useMemo, useState } from 'react'
import { supabase, TYPES_INTERVENTION, ETATS_EQUIPEMENT, ROLES } from '../lib/supabase'
import { Button, Field, Input, Select, Card, Spinner, Badge } from '../components/ui'
import { exportToExcel, RAPPORT_COLUMNS } from '../lib/exportExcel'
import { formatFCFA } from '../lib/format'

const TABS = [
  { id: 'extraction', label: 'Extraction de données' },
  { id: 'utilisateurs', label: 'Utilisateurs' },
  { id: 'references', label: 'Services & structures' },
]

export default function Admin() {
  const [tab, setTab] = useState('extraction')

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Administration</h1>
        <p className="text-sm text-steel/70">Extraction des données et gestion du système</p>
      </div>

      <div className="mb-6 flex gap-1 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id ? 'border-teal text-teal' : 'border-transparent text-steel/60 hover:text-steel'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'extraction' && <Extraction />}
      {tab === 'utilisateurs' && <Utilisateurs />}
      {tab === 'references' && <References />}
    </div>
  )
}

/* ---------------------------------------------------------------- */
/* Onglet : Extraction Excel avec filtres avancés                   */
/* ---------------------------------------------------------------- */
function Extraction() {
  const [rapports, setRapports] = useState([])
  const [equipements, setEquipements] = useState([])
  const [services, setServices] = useState([])
  const [techniciens, setTechniciens] = useState([])
  const [loading, setLoading] = useState(true)

  const [f, setF] = useState({
    du: '', au: '', equipement: '', service: '', type: '', etat: '', technicien: '',
    validesUniquement: false, inclureArchives: true,
  })
  const [cols, setCols] = useState(RAPPORT_COLUMNS.map((c) => c.key))

  useEffect(() => {
    (async () => {
      const [{ data: rap }, { data: eq }, { data: sv }] = await Promise.all([
        supabase.from('rapports').select('*').order('date_intervention', { ascending: false }),
        supabase.from('equipements').select('id, nom').order('nom'),
        supabase.from('services').select('id, nom').order('nom'),
      ])
      setRapports(rap || [])
      setEquipements(eq || [])
      setServices(sv || [])
      setTechniciens([...new Set((rap || []).map((r) => r.technicien_nom).filter(Boolean))].sort())
      setLoading(false)
    })()
  }, [])

  function set(k, v) { setF((s) => ({ ...s, [k]: v })) }

  const filtered = useMemo(() => {
    return rapports.filter((r) => {
      if (!f.inclureArchives && r.archive) return false
      if (f.du && r.date_intervention < f.du) return false
      if (f.au && r.date_intervention > f.au) return false
      if (f.equipement && r.equipement_id !== f.equipement) return false
      if (f.service && r.service_id !== f.service) return false
      if (f.type && r.type_intervention !== f.type) return false
      if (f.etat && r.etat_apres !== f.etat) return false
      if (f.technicien && r.technicien_nom !== f.technicien) return false
      if (f.validesUniquement && !(r.technicien_valide && r.reception_validee)) return false
      return true
    })
  }, [rapports, f])

  function toggleCol(key) {
    setCols((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]))
  }

  function doExport() {
    const selected = RAPPORT_COLUMNS.filter((c) => cols.includes(c.key))
    exportToExcel({
      filename: `extraction_rapports_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheetName: 'Extraction',
      rows: filtered,
      columns: selected.length ? selected : RAPPORT_COLUMNS,
    })
  }

  const coutTotal = filtered.reduce((s, r) => s + (Number(r.cout) || 0), 0)

  if (loading) return <Spinner />

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">Filtres</h2>
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          <Field label="Date du"><Input type="date" value={f.du} onChange={(e) => set('du', e.target.value)} /></Field>
          <Field label="Date au"><Input type="date" value={f.au} onChange={(e) => set('au', e.target.value)} /></Field>
          <Field label="Équipement">
            <Select value={f.equipement} onChange={(e) => set('equipement', e.target.value)}>
              <option value="">Tous</option>
              {equipements.map((eq) => <option key={eq.id} value={eq.id}>{eq.nom}</option>)}
            </Select>
          </Field>
          <Field label="Service">
            <Select value={f.service} onChange={(e) => set('service', e.target.value)}>
              <option value="">Tous</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
            </Select>
          </Field>
          <Field label="Type d'intervention">
            <Select value={f.type} onChange={(e) => set('type', e.target.value)}>
              <option value="">Tous</option>
              {TYPES_INTERVENTION.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>
          <Field label="État après">
            <Select value={f.etat} onChange={(e) => set('etat', e.target.value)}>
              <option value="">Tous</option>
              {ETATS_EQUIPEMENT.map((e) => <option key={e} value={e}>{e}</option>)}
            </Select>
          </Field>
          <Field label="Technicien">
            <Select value={f.technicien} onChange={(e) => set('technicien', e.target.value)}>
              <option value="">Tous</option>
              {techniciens.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>
          <div className="flex flex-col justify-end gap-1">
            <label className="flex items-center gap-2 text-sm text-steel">
              <input type="checkbox" checked={f.validesUniquement} onChange={(e) => set('validesUniquement', e.target.checked)} />
              Validés uniquement
            </label>
            <label className="flex items-center gap-2 text-sm text-steel">
              <input type="checkbox" checked={f.inclureArchives} onChange={(e) => set('inclureArchives', e.target.checked)} />
              Inclure les archivés
            </label>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-teal">Colonnes à exporter</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
          {RAPPORT_COLUMNS.map((c) => (
            <label key={c.key} className="flex items-center gap-2 text-sm text-steel">
              <input type="checkbox" checked={cols.includes(c.key)} onChange={() => toggleCol(c.key)} />
              {c.header}
            </label>
          ))}
        </div>
        <div className="mt-3 flex gap-2 text-xs">
          <button onClick={() => setCols(RAPPORT_COLUMNS.map((c) => c.key))} className="text-teal hover:underline">Tout cocher</button>
          <span className="text-steel/40">·</span>
          <button onClick={() => setCols([])} className="text-teal hover:underline">Tout décocher</button>
        </div>
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <div className="text-2xl font-bold text-teal">{filtered.length}</div>
            <div className="text-steel/60">rapport(s) sélectionné(s)</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-steel">{formatFCFA(coutTotal)}</div>
            <div className="text-steel/60">coût total cumulé</div>
          </div>
        </div>
        <Button onClick={doExport} disabled={filtered.length === 0}>⬇ Exporter en Excel (.xlsx)</Button>
      </Card>
    </div>
  )
}

/* ---------------------------------------------------------------- */
/* Onglet : Utilisateurs                                            */
/* ---------------------------------------------------------------- */
function Utilisateurs() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ email: '', nom_complet: '', mot_de_passe: '', role: 'technicien' })
  const [error, setError] = useState('')

  async function load() {
    const { data } = await supabase.from('utilisateurs').select('id, email, nom_complet, role, actif, cree_le').order('cree_le')
    setUsers(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.from('utilisateurs').insert({
      email: form.email.trim().toLowerCase(),
      nom_complet: form.nom_complet,
      mot_de_passe: form.mot_de_passe,
      role: form.role,
    })
    if (error) { setError(error.message); return }
    setForm({ email: '', nom_complet: '', mot_de_passe: '', role: 'technicien' })
    load()
  }

  async function toggleActif(u) {
    await supabase.from('utilisateurs').update({ actif: !u.actif }).eq('id', u.id)
    load()
  }
  async function remove(u) {
    if (!confirm(`Supprimer ${u.nom_complet} ?`)) return
    await supabase.from('utilisateurs').delete().eq('id', u.id)
    load()
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">Ajouter un utilisateur</h2>
        <form onSubmit={add} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Nom complet" required>
            <Input value={form.nom_complet} onChange={(e) => setForm({ ...form, nom_complet: e.target.value })} required />
          </Field>
          <Field label="E-mail" required>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </Field>
          <Field label="Mot de passe" required>
            <Input value={form.mot_de_passe} onChange={(e) => setForm({ ...form, mot_de_passe: e.target.value })} required />
          </Field>
          <Field label="Rôle">
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </Field>
          {error && <div className="sm:col-span-2 lg:col-span-4 rounded-lg bg-rust/10 px-3 py-2 text-sm text-rust">{error}</div>}
          <div className="sm:col-span-2 lg:col-span-4"><Button type="submit">Créer l'utilisateur</Button></div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-paper text-left text-xs uppercase tracking-wide text-steel/70">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">E-mail</th>
              <th className="px-4 py-3">Rôle</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-medium text-ink">{u.nom_complet}</td>
                <td className="px-4 py-3 text-steel">{u.email}</td>
                <td className="px-4 py-3"><Badge tone={u.role === 'admin' ? 'green' : 'neutral'}>{u.role}</Badge></td>
                <td className="px-4 py-3">{u.actif ? <Badge tone="green">Actif</Badge> : <Badge tone="red">Désactivé</Badge>}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => toggleActif(u)} className="mr-3 text-sm text-teal hover:underline">
                    {u.actif ? 'Désactiver' : 'Activer'}
                  </button>
                  <button onClick={() => remove(u)} className="text-sm text-rust hover:underline">Suppr.</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

/* ---------------------------------------------------------------- */
/* Onglet : Services & structures                                   */
/* ---------------------------------------------------------------- */
function References() {
  const [services, setServices] = useState([])
  const [structures, setStructures] = useState([])
  const [svForm, setSvForm] = useState({ nom: '', description: '' })
  const [stForm, setStForm] = useState({ nom: '', adresse: '', telephone: '', email: '' })
  const [loading, setLoading] = useState(true)

  async function load() {
    const [{ data: sv }, { data: st }] = await Promise.all([
      supabase.from('services').select('*').order('nom'),
      supabase.from('structures').select('*').order('nom'),
    ])
    setServices(sv || [])
    setStructures(st || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function addService(e) {
    e.preventDefault()
    await supabase.from('services').insert(svForm)
    setSvForm({ nom: '', description: '' }); load()
  }
  async function addStructure(e) {
    e.preventDefault()
    await supabase.from('structures').insert(stForm)
    setStForm({ nom: '', adresse: '', telephone: '', email: '' }); load()
  }
  async function delService(id) { await supabase.from('services').delete().eq('id', id); load() }
  async function delStructure(id) { await supabase.from('structures').delete().eq('id', id); load() }

  if (loading) return <Spinner />

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">Services</h2>
        <form onSubmit={addService} className="mb-4 flex gap-2">
          <Input placeholder="Nom du service" value={svForm.nom} onChange={(e) => setSvForm({ ...svForm, nom: e.target.value })} required />
          <Button type="submit">＋</Button>
        </form>
        <ul className="divide-y divide-line">
          {services.map((s) => (
            <li key={s.id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-ink">{s.nom}</span>
              <button onClick={() => delService(s.id)} className="text-rust hover:underline">Suppr.</button>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">Structures intervenantes</h2>
        <form onSubmit={addStructure} className="mb-4 grid gap-2">
          <Input placeholder="Nom" value={stForm.nom} onChange={(e) => setStForm({ ...stForm, nom: e.target.value })} required />
          <Input placeholder="Adresse" value={stForm.adresse} onChange={(e) => setStForm({ ...stForm, adresse: e.target.value })} />
          <div className="flex gap-2">
            <Input placeholder="Téléphone" value={stForm.telephone} onChange={(e) => setStForm({ ...stForm, telephone: e.target.value })} />
            <Input placeholder="E-mail" value={stForm.email} onChange={(e) => setStForm({ ...stForm, email: e.target.value })} />
          </div>
          <Button type="submit">Ajouter la structure</Button>
        </form>
        <ul className="divide-y divide-line">
          {structures.map((s) => (
            <li key={s.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <div className="text-ink">{s.nom}</div>
                <div className="text-xs text-steel/60">{[s.telephone, s.email].filter(Boolean).join(' · ')}</div>
              </div>
              <button onClick={() => delStructure(s.id)} className="text-rust hover:underline">Suppr.</button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
