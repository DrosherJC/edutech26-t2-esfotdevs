import { useEffect, useId, useState } from 'react'

interface CopyFieldProps {
  value: string
  label: string
  compact?: boolean
}

type Estado = 'listo' | 'copiado' | 'error'

export default function CopyField({ value, label, compact = false }: CopyFieldProps) {
  const [estado, setEstado] = useState<Estado>('listo')
  const id = useId()

  useEffect(() => {
    if (estado === 'listo') return
    const timer = window.setTimeout(() => setEstado('listo'), 2400)
    return () => window.clearTimeout(timer)
  }, [estado])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(value)
      setEstado('copiado')
    } catch {
      setEstado('error')
    }
  }

  return (
    <div className={`copy-field${compact ? ' copy-field-compact' : ''}`}>
      <label className="copy-label" htmlFor={id}>{label}</label>
      <div className="copy-row">
        <input id={id} className="copy-input" value={value} readOnly spellCheck={false} onFocus={(event) => event.currentTarget.select()} />
        <button type="button" className="copy-button" data-state={estado} onClick={copiar}>
          <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            {estado === 'copiado'
              ? <path d="m4.5 10.5 3.5 3.5 7.5-8" />
              : <><rect x="7" y="7" width="9" height="9" rx="2" /><path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7" /></>}
          </svg>
          <span>{estado === 'copiado' ? 'Copiada' : 'Copiar'}</span>
        </button>
      </div>
      <p className="copy-status" role="status" aria-live="polite">
        {estado === 'copiado' && 'URL copiada. Pégala como conector en tu IA.'}
        {estado === 'error' && 'No se pudo copiar: selecciona la URL y cópiala con Ctrl+C.'}
      </p>
    </div>
  )
}
