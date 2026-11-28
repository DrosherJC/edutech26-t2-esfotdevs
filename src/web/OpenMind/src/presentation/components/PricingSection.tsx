import { useId, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import type { CalculateUsagePriceUseCase } from '@application/use-cases/CalculateUsagePriceUseCase'
import type { StartUsageCheckoutUseCase } from '@application/use-cases/StartUsageCheckoutUseCase'
import { USAGE_PLAN } from '@domain/entities/UsagePlan'
import GlowCard from '@presentation/components/GlowCard'

interface PricingSectionProps {
  calculateUsagePriceUseCase: CalculateUsagePriceUseCase
  startUsageCheckoutUseCase: StartUsageCheckoutUseCase
}

const dinero = new Intl.NumberFormat('es-EC', { style: 'currency', currency: USAGE_PLAN.currency })
const horasTexto = (horas: number) => `${horas} ${horas === 1 ? 'hora' : 'horas'}`

export default function PricingSection({ calculateUsagePriceUseCase, startUsageCheckoutUseCase }: PricingSectionProps) {
  const sliderId = useId()
  const [horas, setHoras] = useState(10)
  const [pagando, setPagando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cotizacion = useMemo(() => calculateUsagePriceUseCase.execute(horas), [calculateUsagePriceUseCase, horas])
  const gratis = cotizacion.paidHours === 0

  async function pagar() {
    setError(null)
    setPagando(true)
    try {
      await startUsageCheckoutUseCase.execute(cotizacion)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos iniciar el pago.')
    } finally {
      setPagando(false)
    }
  }

  const textoBoton = gratis
    ? `Tus primeras ${USAGE_PLAN.freeHours} horas son gratis`
    : pagando ? 'Abriendo Stripe…' : `Pagar ${dinero.format(cotizacion.totalUsd)} con Stripe`

  return (
    <section className="section pricing" id="precios">
      <div className="shell pricing-layout">
        <div className="pricing-intro">
          <h2>Paga solo por <span>las horas que usas.</span></h2>
          <p>
            Las primeras {USAGE_PLAN.freeHours} horas de uso son gratis. Después, cada hora cuesta {dinero.format(USAGE_PLAN.pricePerHourUsd)}:
            sin suscripción y sin pagar por meses que no estudias.
          </p>
          <ul className="pricing-facts">
            <li>Tu memoria sigue siendo tuya aunque no compres horas.</li>
            <li>Una hora de uso sirve con cualquier IA conectada: ChatGPT, Gemini, Claude o Grok.</li>
            <li>El pago se procesa con Stripe.</li>
          </ul>
        </div>

        <GlowCard className="pricing-card">
          <label className="pricing-label" htmlFor={sliderId}>¿Cuántas horas de uso necesitas?</label>
          <output className="pricing-hours" htmlFor={sliderId} aria-live="polite">{horasTexto(cotizacion.hours)}</output>
          <input
            id={sliderId}
            className="pricing-slider"
            type="range"
            min={USAGE_PLAN.minHours}
            max={USAGE_PLAN.maxHours}
            step={1}
            value={cotizacion.hours}
            aria-valuetext={`${horasTexto(cotizacion.hours)}, total ${dinero.format(cotizacion.totalUsd)}`}
            onChange={(event) => setHoras(Number(event.target.value))}
            style={{ '--avance': `${((cotizacion.hours - USAGE_PLAN.minHours) / (USAGE_PLAN.maxHours - USAGE_PLAN.minHours)) * 100}%` } as CSSProperties}
          />
          <div className="pricing-scale" aria-hidden="true">
            <span>{USAGE_PLAN.minHours} h</span>
            <span>{USAGE_PLAN.maxHours} h</span>
          </div>

          <dl className="pricing-breakdown">
            <div>
              <dt>{horasTexto(cotizacion.freeHours)} gratis</dt>
              <dd>{dinero.format(0)}</dd>
            </div>
            <div>
              <dt>{horasTexto(cotizacion.paidHours)} × {dinero.format(cotizacion.pricePerHourUsd)}</dt>
              <dd>{dinero.format(cotizacion.totalUsd)}</dd>
            </div>
            <div className="pricing-total">
              <dt>Total</dt>
              <dd>{dinero.format(cotizacion.totalUsd)}</dd>
            </div>
          </dl>

          <button
            type="button"
            className="button button-primary pricing-pay"
            disabled={gratis || pagando}
            onClick={() => void pagar()}
          >
            {textoBoton}
          </button>
          {error && <p className="pricing-error" role="alert">{error}</p>}
        </GlowCard>
      </div>
    </section>
  )
}
