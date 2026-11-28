import { useEffect, useState } from 'react'

interface CodeSnippetProps {
  code: string
}

type Estado = 'listo' | 'copiado' | 'error'

export default function CodeSnippet({ code }: CodeSnippetProps) {
  const [estado, setEstado] = useState<Estado>('listo')

  useEffect(() => {
    if (estado === 'listo') return
    const timer = window.setTimeout(() => setEstado('listo'), 2400)
    return () => window.clearTimeout(timer)
  }, [estado])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(code)
      setEstado('copiado')
    } catch {
      setEstado('error')
    }
  }

  return (
    <div className="client-snippet-wrap">
      <pre className="client-snippet"><code>{code}</code></pre>
      <button type="button" className="snippet-copy" data-state={estado} onClick={copiar} aria-label="Copiar configuración">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {estado === 'copiado'
            ? <path d="m4.5 10.5 3.5 3.5 7.5-8" />
            : <><rect x="7" y="7" width="9" height="9" rx="2" /><path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7" /></>}
        </svg>
        <span>{estado === 'copiado' ? 'Copiado' : estado === 'error' ? 'Usa Ctrl+C' : 'Copiar'}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">{estado === 'copiado' ? 'Configuración copiada.' : ''}</span>
    </div>
  )
}
