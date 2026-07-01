import logoUrl from '../assets/logo.png'

// Logo de l'application "Centre Diagnostic".
// variant="dark" => sur fond clair ; variant="light" => fond foncé (carte blanche)
export default function Logo({ className = '', height = 36, withBackplate = false }) {
  const img = (
    <img
      src={logoUrl}
      alt="Centre Diagnostic"
      style={{ height }}
      className="w-auto"
    />
  )
  if (!withBackplate) return <span className={className}>{img}</span>
  return (
    <span className={`inline-flex items-center rounded-lg bg-white px-3 py-2 shadow-sm ${className}`}>
      {img}
    </span>
  )
}
