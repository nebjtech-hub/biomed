// Small reusable UI primitives used across the app.

export function Button({ variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-sky/40 disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'brand-gradient text-white hover:opacity-90',
    ghost: 'bg-transparent text-steel hover:bg-line/60',
    outline: 'border border-line bg-white text-steel hover:bg-paper',
    danger: 'bg-rust text-white hover:bg-rust/90',
    subtle: 'bg-paper text-steel hover:bg-line/70',
  }
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />
}

export function Field({ label, children, required, hint }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-steel">
        {label} {required && <span className="text-rust">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-steel/60">{hint}</span>}
    </label>
  )
}

const inputCls =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-steel/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20'

export function Input(props) {
  return <input className={inputCls} {...props} />
}

export function Textarea(props) {
  return <textarea className={`${inputCls} min-h-[80px] resize-y`} {...props} />
}

export function Select({ children, ...props }) {
  return <select className={inputCls} {...props}>{children}</select>
}

export function Badge({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-line/70 text-steel',
    green: 'bg-teal/15 text-teal-dark',
    blue: 'bg-sky/15 text-sky-dark',
    amber: 'bg-amber/15 text-amber',
    red: 'bg-rust/10 text-rust',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl border border-line bg-white shadow-sm ${className}`}>
      {children}
    </div>
  )
}

export function Spinner({ label = 'Chargement…' }) {
  return (
    <div className="flex items-center gap-3 py-8 text-sm text-steel/70">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-teal" />
      {label}
    </div>
  )
}

export function etatTone(etat) {
  if (etat === 'Fonctionnel') return 'green'
  if (etat === 'Fonctionnel avec réserve') return 'amber'
  if (etat === 'Hors service') return 'red'
  return 'neutral'
}
