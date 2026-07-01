import { formatHeureFR, formatFCFA } from './format'
import { LOGO_DATA_URL } from './logoData'

// Generates a printable HTML document for a single report and opens the
// browser print dialog (which also allows "Save as PDF").
export function printRapport(r) {
  const esc = (s) => (s == null ? '' : String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])))
  const row = (label, val) =>
    `<tr><th>${esc(label)}</th><td>${esc(val) || '<span class="muted">—</span>'}</td></tr>`

  const sig = (label, data) =>
    `<div class="sig"><div class="siglab">${esc(label)}</div>${
      data ? `<img src="${data}" alt="signature"/>` : '<div class="sigempty">Non signé</div>'
    }</div>`

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"/>
<title>${esc(r.numero_rapport)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #3A3A3D; margin: 32px; }
  .head { display:flex; justify-content:space-between; align-items:center; border-bottom:3px solid #41B8AC; padding-bottom:14px; }
  .head img { height:54px; }
  .head .right { text-align:right; }
  .head h1 { font-size:17px; margin:0; color:#3A3A3D; }
  .head .sub { color:#89898C; font-size:12px; }
  .num { font-family:'Courier New',monospace; font-size:13px; font-weight:bold; color:#2E9488; margin-top:4px; }
  h2 { font-size:12px; text-transform:uppercase; letter-spacing:1px; color:#2E9488; margin:22px 0 8px; border-bottom:1px solid #DCE6EA; padding-bottom:4px; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th { text-align:left; width:200px; vertical-align:top; padding:5px 10px 5px 0; color:#5E6063; font-weight:600; }
  td { padding:5px 0; vertical-align:top; }
  .muted { color:#b5bcc0; }
  .sigs { display:flex; gap:40px; margin-top:24px; }
  .sig { flex:1; }
  .siglab { font-size:11px; text-transform:uppercase; color:#5E6063; margin-bottom:6px; }
  .sig img { max-height:80px; border-bottom:1px solid #3A3A3D; }
  .sigempty { height:80px; border-bottom:1px solid #DCE6EA; color:#b5bcc0; font-size:12px; display:flex; align-items:flex-end; }
  .foot { margin-top:32px; font-size:10px; color:#b5bcc0; border-top:1px solid #DCE6EA; padding-top:8px; }
  @media print { body { margin:12mm; } }
</style></head>
<body>
  <div class="head">
    <img src="${LOGO_DATA_URL}" alt="Centre Diagnostic"/>
    <div class="right">
      <h1>Rapport de maintenance</h1>
      <div class="sub">Système numérique de maintenance des automates</div>
      <div class="num">${esc(r.numero_rapport)}</div>
    </div>
  </div>

  <h2>Identification de l'équipement</h2>
  <table>
    ${row('Nom de l\'équipement', r.equipement_nom)}
    ${row('Marque', r.equipement_marque)}
    ${row('Modèle', r.equipement_modele)}
    ${row('Numéro de série', r.equipement_numero_serie)}
    ${row('Service utilisateur', r.service_nom)}
  </table>

  <h2>Intervention</h2>
  <table>
    ${row('Date', r.date_intervention)}
    ${row('Heure de début', formatHeureFR(r.heure_debut))}
    ${row('Heure de fin', formatHeureFR(r.heure_fin))}
    ${row('Type', r.type_intervention)}
    ${row('Coût', r.cout != null ? formatFCFA(r.cout) : '')}
  </table>

  <h2>Description</h2>
  <table>
    ${row('Motif', r.motif)}
    ${row('Constats', r.constats)}
    ${row('Diagnostic', r.diagnostic)}
    ${row('Actions réalisées', r.actions_realisees)}
    ${row('Pièces remplacées', r.pieces_remplacees)}
    ${row('Résultat', r.resultat)}
  </table>

  <h2>État après intervention</h2>
  <table>${row('État', r.etat_apres)}</table>

  <h2>Validation</h2>
  <table>
    ${row('Technicien', r.technicien_nom)}
    ${row('Validation technicien', r.technicien_valide ? 'Validé' : 'Non validé')}
    ${row('Responsable utilisateur', r.responsable_nom)}
    ${row('Réception de l\'équipement', r.reception_validee ? 'Validée' : 'Non validée')}
  </table>

  <div class="sigs">
    ${sig('Signature technicien', r.signature_technicien)}
    ${sig('Signature responsable', r.signature_responsable)}
  </div>

  <div class="foot">Centre Diagnostic — Document généré le ${new Date().toLocaleString('fr-FR')} — Rapport ${esc(r.numero_rapport)}</div>
  <script>window.onload = () => { window.print(); }</script>
</body></html>`

  const w = window.open('', '_blank')
  if (!w) {
    alert("Veuillez autoriser les fenêtres pop-up pour générer le PDF / imprimer.")
    return
  }
  w.document.write(html)
  w.document.close()
}
