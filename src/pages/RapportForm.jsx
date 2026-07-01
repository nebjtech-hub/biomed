import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase, TYPES_INTERVENTION, ETATS_EQUIPEMENT } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Button, Field, Input, Textarea, Select, Card, Spinner } from '../components/ui'
import SignaturePad from '../components/SignaturePad'

const empty = {
  equipement_id: '',
  equipement_nom: '', equipement_marque: '', equipement_modele: '', equipement_numero_serie: '',
  service_id: '', service_nom: '',
  structure_id: '',
  date_intervention: new Date().toISOString().slice(0, 10),
  heure_debut: '', heure_fin: '',
  type_intervention: 'Maintenance corrective',
  motif: '', constats: '', diagnostic: '', actions_realisees: '',
  pieces_remplacees: '', resultat: '', cout: '',
  etat_apres: 'Fonctionnel',
  technicien_nom: '', signature_technicien: null, technicien_valide: false,
  responsable_nom: '', signature_responsable: null, reception_validee: false,
}

export default function RapportForm() {
  const { id } = useParams()
  const editing = !!id
  const navigate = useNavigate()
  const { user } = useAuth()

  const [form, setForm] = useState(empty)
  const [equipements, setEquipements] = useState([])
  const [services, setServices] = useState([])
  const [structures, setStructures] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Ajout d'une structure intervenante à la volée
  const [showNewStructure, setShowNewStructure] = useState(false)
  const [newStructure, setNewStructure] = useState({ nom: '', adresse: '', telephone: '', email: '' })
  const [savingStructure, setSavingStructure] = useState(false)

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  useEffect(() => {
    (async () => {
      const [{ data: eq }, { data: sv }, { data: st }] = await Promise.all([
        supabase.from('equipements').select('*').order('nom'),
        supabase.from('services').select('*').order('nom'),
        supabase.from('structures').select('*').order('nom'),
      ])
      setEquipements(eq || [])
      setServices(sv || [])
      setStructures(st || [])

      if (editing) {
        const { data } = await supabase.from('rapports').select('*').eq('id', id).single()
        if (data) setForm({ ...empty, ...data, cout: data.cout ?? '' })
      } else {
        set('technicien_nom', user?.nom_complet || '')
      }
      setLoading(false)
    })()
  }, [id]) // eslint-disable-line

  // When an equipment is selected, copy its identifying fields.
  function chooseEquipement(eqId) {
    set('equipement_id', eqId)
    const eq = equipements.find((e) => e.id === eqId)
    if (eq) {
      setForm((f) => ({
        ...f,
        equipement_id: eqId,
        equipement_nom: eq.nom || '',
        equipement_marque: eq.marque || '',
        equipement_modele: eq.modele || '',
        equipement_numero_serie: eq.numero_serie || '',
        service_id: eq.service_id || '',
        service_nom: services.find((s) => s.id === eq.service_id)?.nom || '',
      }))
    }
  }

  async function ajouterStructure() {
    if (!newStructure.nom.trim()) { setError('Le nom de la structure est requis.'); return }
    setSavingStructure(true)
    const { data, error } = await supabase
      .from('structures')
      .insert({
        nom: newStructure.nom.trim(),
        adresse: newStructure.adresse || null,
        telephone: newStructure.telephone || null,
        email: newStructure.email || null,
      })
      .select()
      .single()
    setSavingStructure(false)
    if (error) { setError('Erreur lors de l\'ajout de la structure : ' + error.message); return }
    setStructures((s) => [...s, data].sort((a, b) => a.nom.localeCompare(b.nom)))
    set('structure_id', data.id)
    setNewStructure({ nom: '', adresse: '', telephone: '', email: '' })
    setShowNewStructure(false)
    setError('')
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!form.equipement_nom.trim()) { setError("Le nom de l'équipement est requis."); return }
    if (!form.date_intervention) { setError("La date d'intervention est requise."); return }
    setSaving(true)

    const payload = {
      equipement_id: form.equipement_id || null,
      equipement_nom: form.equipement_nom,
      equipement_marque: form.equipement_marque,
      equipement_modele: form.equipement_modele,
      equipement_numero_serie: form.equipement_numero_serie,
      service_id: form.service_id || null,
      service_nom: form.service_nom || services.find((s) => s.id === form.service_id)?.nom || '',
      structure_id: form.structure_id || null,
      date_intervention: form.date_intervention,
      heure_debut: form.heure_debut || null,
      heure_fin: form.heure_fin || null,
      type_intervention: form.type_intervention,
      motif: form.motif, constats: form.constats, diagnostic: form.diagnostic,
      actions_realisees: form.actions_realisees, pieces_remplacees: form.pieces_remplacees,
      resultat: form.resultat,
      cout: form.cout === '' ? null : Number(form.cout),
      etat_apres: form.etat_apres,
      technicien_id: user?.id || null,
      technicien_nom: form.technicien_nom,
      signature_technicien: form.signature_technicien,
      technicien_valide: form.technicien_valide,
      responsable_nom: form.responsable_nom,
      signature_responsable: form.signature_responsable,
      reception_validee: form.reception_validee,
    }

    let res
    if (editing) {
      res = await supabase.from('rapports').update(payload).eq('id', id).select().single()
    } else {
      // Numéro de rapport généré côté base
      const { data: num } = await supabase.rpc('generer_numero_rapport')
      payload.numero_rapport = num || `RAP-${Date.now()}`
      res = await supabase.from('rapports').insert(payload).select().single()
    }

    setSaving(false)
    if (res.error) { setError('Erreur lors de l\'enregistrement : ' + res.error.message); return }
    navigate(`/rapports/${res.data.id}`)
  }

  if (loading) return <div className="p-6"><Spinner /></div>

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">
          {editing ? 'Modifier le rapport' : 'Nouveau rapport de maintenance'}
        </h1>
        <p className="text-sm text-steel/70">Renseignez l'intervention réalisée sur l'automate.</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        {/* Équipement */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">
            Identification de l'équipement
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Équipement enregistré" hint="Sélectionner pré-remplit les champs ci-dessous">
              <Select value={form.equipement_id} onChange={(e) => chooseEquipement(e.target.value)}>
                <option value="">— Saisie manuelle —</option>
                {equipements.map((eq) => (
                  <option key={eq.id} value={eq.id}>{eq.nom} ({eq.numero_serie || 'sans n° série'})</option>
                ))}
              </Select>
            </Field>
            <Field label="Service utilisateur">
              <Select
                value={form.service_id}
                onChange={(e) => {
                  set('service_id', e.target.value)
                  set('service_nom', services.find((s) => s.id === e.target.value)?.nom || '')
                }}
              >
                <option value="">—</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
              </Select>
            </Field>
            <Field label="Nom de l'équipement" required>
              <Input value={form.equipement_nom} onChange={(e) => set('equipement_nom', e.target.value)} />
            </Field>
            <Field label="Marque">
              <Input value={form.equipement_marque} onChange={(e) => set('equipement_marque', e.target.value)} />
            </Field>
            <Field label="Modèle">
              <Input value={form.equipement_modele} onChange={(e) => set('equipement_modele', e.target.value)} />
            </Field>
            <Field label="Numéro de série">
              <Input value={form.equipement_numero_serie} onChange={(e) => set('equipement_numero_serie', e.target.value)} />
            </Field>
          </div>
        </Card>

        {/* Intervention */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">Intervention</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date de l'intervention" required>
              <Input type="date" value={form.date_intervention} onChange={(e) => set('date_intervention', e.target.value)} />
            </Field>
            <Field label="Type d'intervention" required>
              <Select value={form.type_intervention} onChange={(e) => set('type_intervention', e.target.value)}>
                {TYPES_INTERVENTION.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Heure de début">
              <Input type="time" value={form.heure_debut || ''} onChange={(e) => set('heure_debut', e.target.value)} />
            </Field>
            <Field label="Heure de fin">
              <Input type="time" value={form.heure_fin || ''} onChange={(e) => set('heure_fin', e.target.value)} />
            </Field>
            <Field label="Structure intervenante">
              <div className="flex gap-2">
                <Select value={form.structure_id} onChange={(e) => set('structure_id', e.target.value)}>
                  <option value="">—</option>
                  {structures.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0 px-3"
                  onClick={() => setShowNewStructure((v) => !v)}
                  title="Ajouter une structure"
                >
                  {showNewStructure ? '×' : '＋'}
                </Button>
              </div>
            </Field>
            <Field label="Coût de l'intervention (FCFA)">
              <Input type="number" step="1" min="0" value={form.cout}
                onChange={(e) => set('cout', e.target.value)} placeholder="0" />
            </Field>
          </div>

          {showNewStructure && (
            <div className="mt-4 rounded-lg border border-line bg-paper p-4">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-teal-dark">
                Nouvelle structure intervenante
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nom" required>
                  <Input value={newStructure.nom}
                    onChange={(e) => setNewStructure({ ...newStructure, nom: e.target.value })} />
                </Field>
                <Field label="Téléphone">
                  <Input value={newStructure.telephone}
                    onChange={(e) => setNewStructure({ ...newStructure, telephone: e.target.value })} />
                </Field>
                <Field label="Adresse">
                  <Input value={newStructure.adresse}
                    onChange={(e) => setNewStructure({ ...newStructure, adresse: e.target.value })} />
                </Field>
                <Field label="E-mail">
                  <Input value={newStructure.email}
                    onChange={(e) => setNewStructure({ ...newStructure, email: e.target.value })} />
                </Field>
              </div>
              <div className="mt-3 flex gap-2">
                <Button type="button" onClick={ajouterStructure} disabled={savingStructure}>
                  {savingStructure ? 'Ajout…' : 'Ajouter à la liste'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowNewStructure(false)}>Annuler</Button>
              </div>
            </div>
          )}
        </Card>

        {/* Description */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">
            Description de l'intervention
          </h2>
          <div className="grid gap-4">
            <Field label="Motif de l'intervention">
              <Textarea value={form.motif} onChange={(e) => set('motif', e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Constats effectués">
                <Textarea value={form.constats} onChange={(e) => set('constats', e.target.value)} />
              </Field>
              <Field label="Diagnostic réalisé">
                <Textarea value={form.diagnostic} onChange={(e) => set('diagnostic', e.target.value)} />
              </Field>
              <Field label="Actions réalisées">
                <Textarea value={form.actions_realisees} onChange={(e) => set('actions_realisees', e.target.value)} />
              </Field>
              <Field label="Pièces remplacées">
                <Textarea value={form.pieces_remplacees} onChange={(e) => set('pieces_remplacees', e.target.value)} />
              </Field>
            </div>
            <Field label="Résultat de l'intervention">
              <Textarea value={form.resultat} onChange={(e) => set('resultat', e.target.value)} />
            </Field>
            <Field label="État de l'équipement après intervention">
              <Select value={form.etat_apres} onChange={(e) => set('etat_apres', e.target.value)}>
                {ETATS_EQUIPEMENT.map((e) => <option key={e} value={e}>{e}</option>)}
              </Select>
            </Field>
          </div>
        </Card>

        {/* Validation */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-teal">Validation</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <Field label="Nom du technicien">
                <Input value={form.technicien_nom} onChange={(e) => set('technicien_nom', e.target.value)} />
              </Field>
              <SignaturePad
                label="Signature du technicien"
                value={form.signature_technicien}
                onChange={(v) => set('signature_technicien', v)}
              />
              <label className="flex items-center gap-2 text-sm text-steel">
                <input type="checkbox" checked={form.technicien_valide}
                  onChange={(e) => set('technicien_valide', e.target.checked)} />
                Validation du technicien
              </label>
            </div>
            <div className="space-y-3">
              <Field label="Nom du responsable utilisateur">
                <Input value={form.responsable_nom} onChange={(e) => set('responsable_nom', e.target.value)} />
              </Field>
              <SignaturePad
                label="Signature du responsable"
                value={form.signature_responsable}
                onChange={(v) => set('signature_responsable', v)}
              />
              <label className="flex items-center gap-2 text-sm text-steel">
                <input type="checkbox" checked={form.reception_validee}
                  onChange={(e) => set('reception_validee', e.target.checked)} />
                Réception de l'équipement validée
              </label>
            </div>
          </div>
        </Card>

        {error && <div className="rounded-lg bg-rust/10 px-4 py-3 text-sm text-rust">{error}</div>}

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? 'Enregistrement…' : editing ? 'Enregistrer les modifications' : 'Créer le rapport'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Annuler</Button>
        </div>
      </form>
    </div>
  )
}
