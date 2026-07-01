import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Button, Card, Spinner, Badge, etatTone } from '../components/ui'
import { printRapport } from '../lib/printRapport'
import { formatHeureFR, formatFCFA } from '../lib/format'

function Row({ label, value }) {
  return (
    <div className="grid grid-cols-3 gap-2 py-2">
      <dt className="text-sm font-medium text-steel/70">{label}</dt>
      <dd className="col-span-2 text-sm text-ink">{value || <span className="text-steel/40">—</span>}</dd>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <Card className="p-5">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal">{title}</h2>
      <dl className="divide-y divide-line">{children}</dl>
    </Card>
  )
}

export default function RapportDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { canEdit, isAdmin } = useAuth()
  const [r, setR] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('rapports').select('*').eq('id', id).single()
      setR(data)
      setLoading(false)
    })()
  }, [id])

  async function toggleArchive() {
    const { data } = await supabase.from('rapports').update({ archive: !r.archive }).eq('id', id).select().single()
    setR(data)
  }

  async function remove() {
    if (!confirm('Supprimer définitivement ce rapport ?')) return
    await supabase.from('rapports').delete().eq('id', id)
    navigate('/rapports')
  }

  if (loading) return <div className="p-6"><Spinner /></div>
  if (!r) return (
    <div className="p-6">
      <p className="text-steel">Rapport introuvable. <Link to="/rapports" className="text-teal">Retour</Link></p>
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-sm text-teal">{r.numero_rapport}</div>
          <h1 className="text-2xl font-bold text-ink">{r.equipement_nom}</h1>
          <div className="mt-1 flex items-center gap-2 text-sm text-steel/70">
            <span>{r.type_intervention} · {r.date_intervention}</span>
            {r.etat_apres && <Badge tone={etatTone(r.etat_apres)}>{r.etat_apres}</Badge>}
            {r.archive && <Badge>Archivé</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => printRapport(r)}>⎙ PDF / Imprimer</Button>
          {canEdit && <Link to={`/rapports/${id}/modifier`}><Button variant="subtle">Modifier</Button></Link>}
          {canEdit && <Button variant="subtle" onClick={toggleArchive}>{r.archive ? 'Désarchiver' : 'Archiver'}</Button>}
          {isAdmin && <Button variant="danger" onClick={remove}>Supprimer</Button>}
        </div>
      </div>

      <div className="space-y-5">
        <Section title="Identification de l'équipement">
          <Row label="Nom" value={r.equipement_nom} />
          <Row label="Marque" value={r.equipement_marque} />
          <Row label="Modèle" value={r.equipement_modele} />
          <Row label="Numéro de série" value={r.equipement_numero_serie} />
          <Row label="Service utilisateur" value={r.service_nom} />
        </Section>

        <Section title="Intervention">
          <Row label="Date" value={r.date_intervention} />
          <Row label="Heure de début" value={formatHeureFR(r.heure_debut)} />
          <Row label="Heure de fin" value={formatHeureFR(r.heure_fin)} />
          <Row label="Type" value={r.type_intervention} />
          <Row label="Coût" value={r.cout != null ? formatFCFA(r.cout) : null} />
        </Section>

        <Section title="Description">
          <Row label="Motif" value={r.motif} />
          <Row label="Constats" value={r.constats} />
          <Row label="Diagnostic" value={r.diagnostic} />
          <Row label="Actions réalisées" value={r.actions_realisees} />
          <Row label="Pièces remplacées" value={r.pieces_remplacees} />
          <Row label="Résultat" value={r.resultat} />
          <Row label="État après intervention" value={r.etat_apres} />
        </Section>

        <Section title="Validation">
          <Row label="Technicien" value={r.technicien_nom} />
          <Row label="Validation technicien" value={r.technicien_valide ? 'Validé' : 'Non validé'} />
          <Row label="Responsable" value={r.responsable_nom} />
          <Row label="Réception validée" value={r.reception_validee ? 'Validée' : 'Non validée'} />
        </Section>

        {(r.signature_technicien || r.signature_responsable) && (
          <Card className="p-5">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-teal">Signatures</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <div className="mb-1 text-xs text-steel/60">Technicien</div>
                {r.signature_technicien
                  ? <img src={r.signature_technicien} alt="signature technicien" className="max-h-24 border-b border-ink" />
                  : <span className="text-sm text-steel/40">Non signé</span>}
              </div>
              <div>
                <div className="mb-1 text-xs text-steel/60">Responsable</div>
                {r.signature_responsable
                  ? <img src={r.signature_responsable} alt="signature responsable" className="max-h-24 border-b border-ink" />
                  : <span className="text-sm text-steel/40">Non signé</span>}
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="mt-6">
        <Link to="/rapports" className="text-sm font-semibold text-teal hover:underline">← Retour aux rapports</Link>
      </div>
    </div>
  )
}
