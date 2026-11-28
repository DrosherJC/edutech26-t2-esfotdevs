import { useCallback, useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { BuildContentTreeUseCase } from '@application/use-cases/BuildContentTreeUseCase'
import type { BuildKnowledgeGraphUseCase } from '@application/use-cases/BuildKnowledgeGraphUseCase'
import type { GetStudentMemoryUseCase } from '@application/use-cases/GetStudentMemoryUseCase'
import type { StudentSessionUseCase } from '@application/use-cases/StudentSessionUseCase'
import type { StudentMemory } from '@domain/entities/StudentMemory'
import GlowCard from '@presentation/components/GlowCard'
import MemoryDashboard from '@presentation/components/memory/MemoryDashboard'

interface MyMemoriesSectionProps {
  getStudentMemoryUseCase: GetStudentMemoryUseCase
  studentSessionUseCase: StudentSessionUseCase
  buildKnowledgeGraphUseCase: BuildKnowledgeGraphUseCase
  buildContentTreeUseCase: BuildContentTreeUseCase
}

type Estado =
  | { tipo: 'revisando' }
  | { tipo: 'formulario'; error?: string }
  | { tipo: 'enlace'; email: string }
  | { tipo: 'cargando' }
  | { tipo: 'memoria'; memoria: StudentMemory }
  | { tipo: 'error'; mensaje: string }

export default function MyMemoriesSection({
  getStudentMemoryUseCase,
  studentSessionUseCase,
  buildKnowledgeGraphUseCase,
  buildContentTreeUseCase,
}: MyMemoriesSectionProps) {
  const inputId = useId()
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [estado, setEstado] = useState<Estado>({ tipo: 'revisando' })

  const cargarMemoria = useCallback(async () => {
    setEstado({ tipo: 'cargando' })
    try {
      const memoria = await getStudentMemoryUseCase.execute()
      setEstado(memoria
        ? { tipo: 'memoria', memoria }
        : { tipo: 'error', mensaje: 'No pudimos identificar tu cuenta. Vuelve a ingresar con tu correo.' })
    } catch (error) {
      setEstado({ tipo: 'error', mensaje: error instanceof Error ? error.message : 'No pudimos cargar tus memorias.' })
    }
  }, [getStudentMemoryUseCase])

  useEffect(() => {
    let activo = true
    studentSessionUseCase.currentEmail().then((correo) => {
      if (!activo) return
      if (correo) void cargarMemoria()
      else setEstado({ tipo: 'formulario' })
    })
    const dejarDeEscuchar = studentSessionUseCase.watch((correo) => {
      if (!activo) return
      if (correo) void cargarMemoria()
      else setEstado({ tipo: 'formulario' })
    })
    return () => {
      activo = false
      dejarDeEscuchar()
    }
  }, [studentSessionUseCase, cargarMemoria])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setEnviando(true)
    try {
      const volverAqui = `${window.location.origin}${window.location.pathname}#mis-memorias`
      await studentSessionUseCase.requestAccess(email, volverAqui)
      setEstado({ tipo: 'enlace', email: email.trim().toLowerCase() })
    } catch (error) {
      setEstado({ tipo: 'formulario', error: error instanceof Error ? error.message : 'No pudimos enviar el enlace.' })
    } finally {
      setEnviando(false)
    }
  }

  async function handleLogout() {
    await studentSessionUseCase.signOut()
    setEstado({ tipo: 'formulario' })
  }

  if (estado.tipo === 'memoria') {
    return (
      <MemoryDashboard
        memory={estado.memoria}
        buildKnowledgeGraphUseCase={buildKnowledgeGraphUseCase}
        buildContentTreeUseCase={buildContentTreeUseCase}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <section className="section memories" id="mis-memorias">
      <div className="shell memories-shell">
        <div className="memories-heading">
          <h2>Mis <span>Memorias.</span></h2>
          <p>Ingresa con el correo que usas en OpenMind para consultar tus apuntes y materias guardadas.</p>
        </div>

        <GlowCard className="memories-card">
          {(estado.tipo === 'revisando' || estado.tipo === 'cargando') && (
            <div className="memories-confirmation" role="status" aria-live="polite">
              <h3>{estado.tipo === 'revisando' ? 'Revisando tu sesión…' : 'Cargando tus memorias…'}</h3>
              <p>Un momento, estamos trayendo tus notas.</p>
            </div>
          )}

          {estado.tipo === 'enlace' && (
            <div className="memories-confirmation" role="status" aria-live="polite">
              <span className="memories-badge">Enlace enviado</span>
              <h3>Revisa tu correo</h3>
              <p>
                Te enviamos un enlace de acceso a <strong>{estado.email}</strong>. Ábrelo en <strong>este mismo navegador</strong> y volverás aquí con tu sesión iniciada.
              </p>
              <div className="memories-actions">
                <button type="button" className="text-link" onClick={() => setEstado({ tipo: 'formulario' })}>
                  Usar otro correo <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          )}

          {estado.tipo === 'error' && (
            <div className="memories-confirmation" role="alert">
              <span className="memories-badge">Algo salió mal</span>
              <h3>No pudimos abrir tus memorias</h3>
              <p>{estado.mensaje}</p>
              <div className="memories-actions">
                <button type="button" className="button button-primary" onClick={() => void cargarMemoria()}>
                  Reintentar <span aria-hidden="true">→</span>
                </button>
                <button type="button" className="text-link" onClick={() => void handleLogout()}>
                  Ingresar con otro correo <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          )}

          {estado.tipo === 'formulario' && (
            <form className="memories-form" onSubmit={handleSubmit} noValidate>
              <h3>Ingresa con tu correo</h3>
              <p className="memories-info">
                Usa el correo con el que conectaste OpenMind en tu IA. Te enviaremos un enlace para entrar, sin contraseña.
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
                aria-invalid={Boolean(estado.error)}
                aria-describedby={estado.error ? `${inputId}-error` : undefined}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              {estado.error && <p id={`${inputId}-error`} className="memories-error" role="alert">{estado.error}</p>}
              <div className="memories-actions">
                <button type="submit" className="button button-primary" disabled={enviando}>
                  {enviando ? 'Enviando…' : 'Enviarme el enlace'} <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          )}
        </GlowCard>
      </div>
    </section>
  )
}
