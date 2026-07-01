// Helpers de format français (heures) et devise franc CFA (XOF).

// "14:30" (input HTML time) -> "14h30" ; "09:00" -> "09h00"
export function formatHeureFR(t) {
  if (!t) return ''
  const [h, m] = String(t).split(':')
  if (h == null) return t
  return `${h}h${(m ?? '00').padStart(2, '0')}`
}

// Montant -> "12 500 FCFA"
export function formatFCFA(value) {
  if (value === null || value === undefined || value === '') return ''
  const n = Number(value)
  if (Number.isNaN(n)) return ''
  return `${n.toLocaleString('fr-FR')} FCFA`
}

export const DEVISE = 'FCFA'
