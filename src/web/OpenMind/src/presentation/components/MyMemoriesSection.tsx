import { useId, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { BuildContentTreeUseCase } from '@application/use-cases/BuildContentTreeUseCase'
import type { BuildKnowledgeGraphUseCase } from '@application/use-cases/BuildKnowledgeGraphUseCase'
import type { GetStudentMemoryUseCase } from '@application/use-cases/GetStudentMemoryUseCase'
import GlowCard from '@presentation/components/GlowCard'
import MemoryDashboard from '@presentation/components/memory/MemoryDashboard'

interface MyMemoriesSectionProps {
  getStudentMemoryUseCase: GetStudentMemoryUseCase
  buildKnowledgeGraphUseCase: BuildKnowledgeGraphUseCase
  buildContentTreeUseCase: BuildContentTreeUseCase
}

export default function MyMemoriesSection({
  getStudentMemoryUseCase,
  buildKnowledgeGraphUseCase,
  buildContentTreeUseCase,
}: MyMemoriesSectionProps) {
  const inputId = useId()
  const [email, setEmail] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null)

  const studentMemory = useMemo(
    () => (confirmedEmail ? getStudentMemoryUseCase.execute(confirmedEmail) : null),
    [confirmedEmail, getStudentMemoryUseCase],
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanEmail = email.trim()
    if (!cleanEmail) return
    setSubmittedEmail(cleanEmail)
  }

  function handleConfirmAccess() {
    if (!submittedEmail) return
    setConfirmedEmail(submittedEmail)
  }

  function handleReset() {
    setSubmittedEmail(null)
    setConfirmedEmail(null)
  }

  if (studentMemory) {
    return (
      <MemoryDashboard
        memory={studentMemory}
        buildKnowledgeGraphUseCase={buildKnowledgeGraphUseCase}
        buildContentTreeUseCase={buildContentTreeUseCase}
        onLogout={handleReset}
      />
    )
  }

  return (
    <section className="section memories" id="mis-memorias">
      <div className="shell memories-shell">
        <div className="memories-heading">
          <h2>Mis <span>Memorias.</span></h2>
          <p>Ingresa con tu cuenta registrada en el servidor MCP para consultar tus apuntes y materias guardadas.</p>
        </div>

        <GlowCard className="memories-card">
          {submittedEmail ? (
            <div className="memories-confirmation" role="status" aria-live="polite">
              <span className="memories-badge">Confirmación pendiente</span>
              <h3>Revisa tu correo</h3>
              <p>
                Debes revisar tu correo <strong>{submittedEmail}</strong> y confirmar tu ingreso para acceder a tus memorias.
              </p>
              <div className="memories-actions">
                <button type="button" className="button button-primary" onClick={handleConfirmAccess}>
                  Ya confirmé mi correo <span aria-hidden="true">→</span>
                </button>
                <button type="button" className="text-link" onClick={handleReset}>
                  Usar otro correo <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          ) : (
            <form className="memories-form" onSubmit={handleSubmit}>
              <h3>Correo registrado en el MCP</h3>
              <p className="memories-info">
                Añade el correo electrónico con el que conectaste OpenMind en tu IA para verificar tu acceso.
              </p>
              <label className="memories-label" htmlFor={inputId}>
                Correo electrónico
              </label>
              <input
                id={inputId}
                className="memories-input"
                type="email"
                name="email"
                placeholder="tu@correo.com"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <div className="memories-actions">
                <button type="submit" className="button button-primary">
                  Ingresar <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          )}
        </GlowCard>
      </div>
    </section>
  )
}
