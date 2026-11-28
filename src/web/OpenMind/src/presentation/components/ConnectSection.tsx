import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { ConnectClient } from '@domain/entities/ConnectClient'
import CodeSnippet from './CodeSnippet'
import CopyField from './CopyField'
import GlowCard from './GlowCard'

interface ConnectSectionProps {
  mcpUrl: string
  clients: readonly ConnectClient[]
}

export default function ConnectSection({ mcpUrl, clients }: ConnectSectionProps) {
  const [activo, setActivo] = useState(clients[0]?.id ?? '')
  const cliente = clients.find((item) => item.id === activo) ?? clients[0]

  function moverConTeclado(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const pasos: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }
    if (!(event.key in pasos)) return
    event.preventDefault()
    const siguiente = clients[(index + pasos[event.key] + clients.length) % clients.length]
    setActivo(siguiente.id)
    document.getElementById(`cliente-${siguiente.id}`)?.focus()
  }

  return (
    <section className="section connect" id="conectar">
      <div className="shell connect-layout">
        <div className="connect-intro">
          <h2>Conecta tu memoria <span>en dos minutos.</span></h2>
          <p>Copia esta URL y agrégala a tu IA. Al conectar se abre OpenMind: inicias sesión con tu correo o con Google, pulsas Permitir y listo. No necesitas crear otra cuenta.</p>
          <GlowCard className="connect-url">
            <CopyField value={mcpUrl} label="URL de tu memoria (servidor MCP)" />
          </GlowCard>
          <ul className="connect-facts">
            <li>Tu cuenta se crea sola con tu correo la primera vez.</li>
            <li>Cada IA pide permiso una sola vez; después renueva el acceso por su cuenta.</li>
            <li>Tu memoria está separada de la de otros estudiantes.</li>
          </ul>
        </div>

        <GlowCard className="connect-guide">
          <div className="client-tabs" role="tablist" aria-label="Elige tu IA">
            {clients.map((item, index) => (
              <button
                key={item.id}
                id={`cliente-${item.id}`}
                type="button"
                role="tab"
                aria-selected={item.id === cliente.id}
                aria-controls="cliente-panel"
                tabIndex={item.id === cliente.id ? 0 : -1}
                onClick={() => setActivo(item.id)}
                onKeyDown={(event) => moverConTeclado(event, index)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div id="cliente-panel" role="tabpanel" aria-labelledby={`cliente-${cliente.id}`} className="client-panel">
            <h3>Conectar con {cliente.name}</h3>
            <ol className="client-steps">
              {cliente.steps.map((paso) => <li key={paso}>{paso}</li>)}
            </ol>
            {cliente.snippet && <CodeSnippet code={cliente.snippet} />}
            {cliente.note && (
              <p className="client-note">
                {cliente.note.text}
                {cliente.note.href && <> <a href={cliente.note.href} target="_blank" rel="noreferrer">{cliente.note.linkLabel} <span aria-hidden="true">↗</span></a></>}
              </p>
            )}
          </div>
        </GlowCard>
      </div>
    </section>
  )
}
