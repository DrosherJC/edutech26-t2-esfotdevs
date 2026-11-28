import { useCallback, useEffect, useState } from 'react'
import type { GetUsageBalanceUseCase } from '@application/use-cases/GetUsageBalanceUseCase'
import type { StudentSessionUseCase } from '@application/use-cases/StudentSessionUseCase'
import type { UsageBalance } from '@domain/entities/UsagePlan'

interface UsageBalanceCardProps {
  getUsageBalanceUseCase: GetUsageBalanceUseCase
  studentSessionUseCase: StudentSessionUseCase
  compact?: boolean
}

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'sin-sesion' }
  | { tipo: 'saldo'; saldo: UsageBalance }
  | { tipo: 'error' }

const tiempoTexto = (segundos: number) => {
  const horas = Math.floor(segundos / 3600)
  const minutos = Math.floor((segundos % 3600) / 60)
  if (horas === 0) return `${minutos} min`
  return minutos === 0 ? `${horas} h` : `${horas} h ${minutos} min`
}

export default function UsageBalanceCard({ getUsageBalanceUseCase, studentSessionUseCase, compact = false }: UsageBalanceCardProps) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'cargando' })

  const cargar = useCallback(async (correo: string | null) => {
    if (!correo) return setEstado({ tipo: 'sin-sesion' })
    try {
      const saldo = await getUsageBalanceUseCase.execute()
      setEstado(saldo ? { tipo: 'saldo', saldo } : { tipo: 'sin-sesion' })
    } catch {
      setEstado({ tipo: 'error' })
    }
  }, [getUsageBalanceUseCase])

  useEffect(() => {
    let activo = true
    studentSessionUseCase.currentEmail().then((correo) => { if (activo) void cargar(correo) })
    const dejarDeEscuchar = studentSessionUseCase.watch((correo) => { if (activo) void cargar(correo) })
    return () => {
      activo = false
      dejarDeEscuchar()
    }
  }, [studentSessionUseCase, cargar])

  if (estado.tipo === 'cargando') {
    return <div className="usage-card" role="status" aria-live="polite"><p className="usage-note">Revisando tu tiempo de uso…</p></div>
  }

  if (estado.tipo === 'sin-sesion') {
    if (compact) return null
    return (
      <div className="usage-card">
        <p className="usage-title">Tu tiempo de uso</p>
        <p className="usage-note">Ingresa en <a href="#mis-memorias">Mis memorias</a> para ver cuántas horas te quedan.</p>
      </div>
    )
  }

  if (estado.tipo === 'error') {
    return <div className="usage-card"><p className="usage-note">No pudimos cargar tu tiempo de uso.</p></div>
  }

  const { saldo } = estado
  const agotado = saldo.remainingSeconds <= 0
  const usado = saldo.availableSeconds > 0 ? Math.min(100, (saldo.usedSeconds / saldo.availableSeconds) * 100) : 100

  return (
    <div className="usage-card" data-agotado={agotado} data-compact={compact}>
      <div className="usage-head">
        <p className="usage-title">Tu tiempo de uso</p>
        <button type="button" className="usage-refresh" onClick={() => void studentSessionUseCase.currentEmail().then(cargar)}>Actualizar</button>
      </div>
      <p className="usage-remaining">
        {agotado ? 'Sin horas disponibles' : <>Te quedan <strong>{tiempoTexto(saldo.remainingSeconds)}</strong></>}
      </p>
      <div
        className="usage-bar"
        role="progressbar"
        aria-label="Tiempo usado"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(usado)}
        aria-valuetext={`Usaste ${tiempoTexto(saldo.usedSeconds)} de ${tiempoTexto(saldo.availableSeconds)}`}
      >
        <span style={{ width: `${usado}%` }} />
      </div>
      <p className="usage-note">
        Usaste {tiempoTexto(saldo.usedSeconds)} de {tiempoTexto(saldo.availableSeconds)}
        {' '}({saldo.freeHours} h gratis{saldo.purchasedHours > 0 ? ` + ${saldo.purchasedHours} h compradas` : ''}).
      </p>
      {agotado && (
        <p className="usage-note usage-alert">
          Tus IAs ya no pueden usar OpenMind hasta que compres más horas. Tu memoria sigue guardada.
          {compact && <> <a href="#precios">Comprar horas</a></>}
        </p>
      )}
      {!agotado && compact && <p className="usage-note"><a href="#precios">Comprar más horas</a></p>}
    </div>
  )
}
