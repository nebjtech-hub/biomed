/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Charte graphique "Centre Diagnostic"
        sky:    '#5AC2EC',   // bleu ciel du logo
        teal:   '#41B8AC',   // teal/vert du logo
        'sky-dark':  '#2FA6D6',
        'teal-dark': '#2E9488',
        ink:    '#3A3A3D',   // gris foncé pour titres
        grey:   '#89898C',   // gris neutre du logo (texte)
        steel:  '#5E6063',   // gris moyen pour textes secondaires
        paper:  '#F4F8FA',   // fond clair légèrement bleuté
        line:   '#DCE6EA',   // bordures
        amber:  '#D9913A',
        rust:   '#C0584F',
      },
    },
  },
  plugins: [],
}
