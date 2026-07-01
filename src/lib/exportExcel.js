import * as XLSX from 'xlsx'
import { formatHeureFR } from './format'

// Build and download an .xlsx file from an array of row objects.
// columns: [{ key, header }] controls order and headers.
export function exportToExcel({ filename, sheetName = 'Rapports', rows, columns }) {
  const headers = columns.map((c) => c.header)
  const data = rows.map((r) => columns.map((c) => formatCell(c.key, r[c.key])))

  const ws = XLSX.utils.aoa_to_sheet([headers, ...data])

  // Column widths based on content length
  ws['!cols'] = columns.map((c, i) => {
    const maxLen = Math.max(
      c.header.length,
      ...data.map((row) => String(row[i] ?? '').length)
    )
    return { wch: Math.min(Math.max(maxLen + 2, 10), 50) }
  })

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  XLSX.writeFile(wb, filename)
}

const TIME_KEYS = new Set(['heure_debut', 'heure_fin'])

function formatCell(key, v) {
  if (v === null || v === undefined) return ''
  if (typeof v === 'boolean') return v ? 'Oui' : 'Non'
  if (TIME_KEYS.has(key)) return formatHeureFR(v)
  if (key === 'cout') return v === '' ? '' : Number(v)
  return v
}

// Standard column set for the rapports export.
export const RAPPORT_COLUMNS = [
  { key: 'numero_rapport', header: 'N° Rapport' },
  { key: 'date_intervention', header: 'Date' },
  { key: 'heure_debut', header: 'Heure début' },
  { key: 'heure_fin', header: 'Heure fin' },
  { key: 'type_intervention', header: "Type d'intervention" },
  { key: 'equipement_nom', header: 'Équipement' },
  { key: 'equipement_marque', header: 'Marque' },
  { key: 'equipement_modele', header: 'Modèle' },
  { key: 'equipement_numero_serie', header: 'N° série' },
  { key: 'service_nom', header: 'Service' },
  { key: 'technicien_nom', header: 'Technicien' },
  { key: 'motif', header: 'Motif' },
  { key: 'constats', header: 'Constats' },
  { key: 'diagnostic', header: 'Diagnostic' },
  { key: 'actions_realisees', header: 'Actions réalisées' },
  { key: 'pieces_remplacees', header: 'Pièces remplacées' },
  { key: 'resultat', header: 'Résultat' },
  { key: 'cout', header: 'Coût (FCFA)' },
  { key: 'etat_apres', header: 'État après' },
  { key: 'responsable_nom', header: 'Responsable' },
  { key: 'technicien_valide', header: 'Validé technicien' },
  { key: 'reception_validee', header: 'Réception validée' },
  { key: 'archive', header: 'Archivé' },
  { key: 'cree_le', header: 'Créé le' },
]
