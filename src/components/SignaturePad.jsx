import { useRef, useState, useEffect } from 'react'
import { Button } from './ui'

// Lightweight canvas signature pad. Outputs a PNG data-URL.
export default function SignaturePad({ value, onChange, label }) {
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const [hasInk, setHasInk] = useState(!!value)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#0F1A24'
    if (value) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      img.src = value
    }
  }, []) // eslint-disable-line

  function pos(e) {
    const rect = canvasRef.current.getBoundingClientRect()
    const t = e.touches ? e.touches[0] : e
    return { x: t.clientX - rect.left, y: t.clientY - rect.top }
  }

  function start(e) {
    e.preventDefault()
    drawing.current = true
    const ctx = canvasRef.current.getContext('2d')
    const { x, y } = pos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  function move(e) {
    if (!drawing.current) return
    e.preventDefault()
    const ctx = canvasRef.current.getContext('2d')
    const { x, y } = pos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
    setHasInk(true)
  }

  function end() {
    if (!drawing.current) return
    drawing.current = false
    onChange?.(canvasRef.current.toDataURL('image/png'))
  }

  function clear() {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    setHasInk(false)
    onChange?.(null)
  }

  return (
    <div>
      {label && (
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-steel/80">
          {label}
        </span>
      )}
      <div className="rounded-lg border border-line bg-white">
        <canvas
          ref={canvasRef}
          width={480}
          height={140}
          className="w-full touch-none rounded-lg"
          onMouseDown={start}
          onMouseMove={move}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={start}
          onTouchMove={move}
          onTouchEnd={end}
        />
      </div>
      <div className="mt-1 flex items-center justify-between">
        <span className="text-xs text-steel/50">{hasInk ? 'Signé' : 'Signez dans le cadre'}</span>
        <Button type="button" variant="ghost" className="px-2 py-1 text-xs" onClick={clear}>
          Effacer
        </Button>
      </div>
    </div>
  )
}
