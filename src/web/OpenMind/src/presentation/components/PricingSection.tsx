import { useEffect, useId, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import type { CalculateUsagePriceUseCase } from '@application/use-cases/CalculateUsagePriceUseCase'
import type { GetPaymentGatewayStatusUseCase } from '@application/use-cases/GetPaymentGatewayStatusUseCase'
import type { ResolvePaymentReturnUseCase } from '@application/use-cases/ResolvePaymentReturnUseCase'
import type { StartUsageCheckoutUseCase } from '@application/use-cases/StartUsageCheckoutUseCase'
import type { PaymentSessionResult } from '@domain/entities/Payment'
import { USAGE_PLAN } from '@domain/entities/UsagePlan'
import type { UsageQuote } from '@domain/entities/UsagePlan'
import GlowCard from '@presentation/components/GlowCard'
import StripePaymentScreen from '@presentation/components/StripePaymentScreen'

interface PricingSectionProps {
  calculateUsagePriceUseCase: CalculateUsagePriceUseCase
  startUsageCheckoutUseCase: StartUsageCheckoutUseCase
  getPaymentGatewayStatusUseCase: GetPaymentGatewayStatusUseCase
  resolvePaymentReturnUseCase: ResolvePaymentReturnUseCase
  onGoToMemories?: () => void
}

const dinero = new Intl.NumberFormat('es-EC', { style: 'currency', currency: USAGE_PLAN.currency })
const horasTexto = (horas: number) => `${horas} ${horas === 1 ? 'hora' : 'horas'}`

export default function PricingSection({
  calculateUsagePriceUseCase,
  startUsageCheckoutUseCase,
  getPaymentGatewayStatusUseCase,
  resolvePaymentReturnUseCase,
  onGoToMemories,
}: PricingSectionProps) {
  const sliderId = useId()
  const [horas, setHoras] = useState(10)
  const [checkoutQuote, setCheckoutQuote] = useState<UsageQuote | null>(null)
  const [paymentResult, setPaymentResult] = useState<PaymentSessionResult | null>(null)
  const [verifyingReturn, setVerifyingReturn] = useState(() => resolvePaymentReturnUseCase.hasPendingReturn())
  const configStatus = useMemo(() => getPaymentGatewayStatusUseCase.execute(), [getPaymentGatewayStatusUseCase])
  const cotizacion = useMemo(() => calculateUsagePriceUseCase.execute(horas), [calculateUsagePriceUseCase, horas])
  const gratis = cotizacion.paidHours === 0

  useEffect(() => {
    if (!verifyingReturn) return
    let active = true
    void resolvePaymentReturnUseCase
      .execute()
      .then((result) => {
        if (!active) return
        if (result) {
          setPaymentResult(result)
          if (result.totalHours) {
            setHoras(result.totalHours)
          }
        }
        setVerifyingReturn(false)
      })

    return () => {
      active = false
    }
  }, [resolvePaymentReturnUseCase, verifyingReturn])

  function abrirPasarela() {
    if (gratis) return
    setPaymentResult(null)
    setCheckoutQuote(cotizacion)
  }

  function volverASelector() {
    resolvePaymentReturnUseCase.clear()
    setPaymentResult(null)
    setCheckoutQuote(null)
  }

  function reintentarPago() {
    resolvePaymentReturnUseCase.clear()
    const targetHours = paymentResult?.totalHours ?? checkoutQuote?.hours ?? horas
    const retryQuote = calculateUsagePriceUseCase.execute(targetHours)
    setPaymentResult(null)
    setCheckoutQuote(retryQuote.paidHours > 0 ? retryQuote : null)
  }

  if (verifyingReturn || paymentResult || checkoutQuote) {
    return (
      <StripePaymentScreen
        quote={checkoutQuote}
        configStatus={configStatus}
        result={paymentResult}
        verifying={verifyingReturn}
        startUsageCheckoutUseCase={startUsageCheckoutUseCase}
        onBack={volverASelector}
        onPaymentError={(errorResult) => setPaymentResult(errorResult)}
        onRetry={reintentarPago}
        onGoToMemories={onGoToMemories}
      />
    )
  }

  const textoBoton = gratis
    ? `Tus primeras ${USAGE_PLAN.freeHours} horas son gratis`
    : `Pagar ${dinero.format(cotizacion.totalUsd)} con Stripe`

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
            disabled={gratis}
            onClick={abrirPasarela}
          >
            {textoBoton}
          </button>
        </GlowCard>
      </div>
    </section>
  )
}
