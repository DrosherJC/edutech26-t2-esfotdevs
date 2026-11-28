import { useState } from 'react'
import type { StartUsageCheckoutUseCase } from '@application/use-cases/StartUsageCheckoutUseCase'
import type { PaymentConfigStatus, PaymentSessionResult } from '@domain/entities/Payment'
import type { UsageQuote } from '@domain/entities/UsagePlan'
import { USAGE_PLAN } from '@domain/entities/UsagePlan'
import GlowCard from '@presentation/components/GlowCard'

interface StripePaymentScreenProps {
  quote: UsageQuote | null
  configStatus: PaymentConfigStatus
  result: PaymentSessionResult | null
  verifying: boolean
  startUsageCheckoutUseCase: StartUsageCheckoutUseCase
  onBack: () => void
  onPaymentError: (result: PaymentSessionResult) => void
  onRetry: () => void
  onGoToMemories?: () => void
}

function formatMoney(amountUsd: number, currency: string): string {
  try {
    return new Intl.NumberFormat('es-EC', { style: 'currency', currency }).format(amountUsd)
  } catch {
    return new Intl.NumberFormat('es-EC', { style: 'currency', currency: USAGE_PLAN.currency }).format(amountUsd)
  }
}

const horasTexto = (horas: number) => `${horas} ${horas === 1 ? 'hora' : 'horas'}`

export default function StripePaymentScreen({
  quote,
  configStatus,
  result,
  verifying,
  startUsageCheckoutUseCase,
  onBack,
  onPaymentError,
  onRetry,
  onGoToMemories,
}: StripePaymentScreenProps) {
  const [submitting, setSubmitting] = useState(false)
  const currency = configStatus.currency || USAGE_PLAN.currency

  async function handlePayWithStripe() {
    if (!quote || submitting) return
    setSubmitting(true)
    try {
      await startUsageCheckoutUseCase.execute(quote)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No pudimos iniciar el pago con Stripe.'
      onPaymentError({
        status: 'error',
        title: 'No pudimos iniciar el pago',
        message,
        amountCents: quote.totalCents,
        currency,
        paidHours: quote.paidHours,
        totalHours: quote.hours,
      })
      setSubmitting(false)
    }
  }

  if (verifying) {
    return (
      <section className="section pricing" id="precios">
        <div className="shell payment-shell">
          <GlowCard className="payment-card">
            <div className="payment-status-view" role="status" aria-live="polite">
              <span className="payment-spinner" aria-hidden="true" />
              <span className="payment-badge">Stripe Checkout</span>
              <h2>Verificando tu pago…</h2>
              <p>Estamos confirmando el estado de tu sesión directamente con Stripe.</p>
            </div>
          </GlowCard>
        </div>
      </section>
    )
  }

  if (result) {
    const isSuccess = result.status === 'success'
    const resultCurrency = result.currency || currency
    const formattedAmount = typeof result.amountCents === 'number'
      ? formatMoney(result.amountCents / 100, resultCurrency)
      : null

    return (
      <section className="section pricing" id="precios">
        <div className="shell payment-shell">
          <GlowCard className="payment-card">
            <div className="payment-status-view" role={isSuccess ? 'status' : 'alert'}>
              <span className={`payment-icon ${isSuccess ? 'payment-icon-success' : 'payment-icon-error'}`} aria-hidden="true">
                {isSuccess ? (
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                ) : (
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v4" />
                    <path d="M12 16h.01" />
                  </svg>
                )}
              </span>

              <span className={`payment-badge ${isSuccess ? 'payment-badge-success' : 'payment-badge-error'}`}>
                {isSuccess ? 'Stripe · Pago exitoso' : 'Stripe · Pago no completado'}
              </span>

              <h2>{result.title}</h2>
              <p className="payment-message">{result.message}</p>

              {(formattedAmount || result.totalHours || result.sessionId) && (
                <dl className="pricing-breakdown payment-receipt">
                  {formattedAmount && (
                    <div>
                      <dt>{isSuccess ? 'Monto pagado' : 'Monto seleccionado'}</dt>
                      <dd>{formattedAmount} ({resultCurrency})</dd>
                    </div>
                  )}
                  {typeof result.totalHours === 'number' && result.totalHours > 0 && (
                    <div>
                      <dt>Horas del paquete</dt>
                      <dd>{horasTexto(result.totalHours)}</dd>
                    </div>
                  )}
                  {typeof result.paidHours === 'number' && result.paidHours > 0 && (
                    <div>
                      <dt>Horas facturadas</dt>
                      <dd>{horasTexto(result.paidHours)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Estado</dt>
                    <dd>{isSuccess ? 'Confirmado' : 'Sin cobro confirmado'}</dd>
                  </div>
                  {result.sessionId && (
                    <div>
                      <dt>Referencia Stripe</dt>
                      <dd><code className="payment-session-id">{result.sessionId}</code></dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="payment-actions">
                {isSuccess ? (
                  <>
                    {onGoToMemories && (
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => {
                          onBack()
                          onGoToMemories()
                        }}
                      >
                        Ir a Mis Memorias <span aria-hidden="true">→</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className={`button ${onGoToMemories ? 'button-secondary' : 'button-primary'}`}
                      onClick={onBack}
                    >
                      Volver a precios
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="button button-primary" onClick={onRetry}>
                      Intentar nuevamente <span aria-hidden="true">→</span>
                    </button>
                    <button type="button" className="button button-secondary" onClick={onBack}>
                      Cambiar horas
                    </button>
                  </>
                )}
              </div>
            </div>
          </GlowCard>
        </div>
      </section>
    )
  }

  if (!quote) return null

  const modeLabel = configStatus.mode === 'test'
    ? 'Stripe · Modo pruebas'
    : configStatus.mode === 'live'
      ? 'Stripe · Pago seguro'
      : 'Stripe · Sin configurar'

  return (
    <section className="section pricing" id="precios">
      <div className="shell payment-shell">
        <GlowCard className="payment-card">
          <div className="payment-checkout-view">
            <div className="payment-topbar">
              <button type="button" className="text-link payment-back" onClick={onBack} disabled={submitting}>
                <span aria-hidden="true">←</span> Cambiar horas
              </button>
              <span className={`payment-badge ${configStatus.configured ? '' : 'payment-badge-error'}`}>
                {modeLabel}
              </span>
            </div>

            <div className="payment-header">
              <h2>Pasarela de pago <span>Stripe.</span></h2>
              <p>
                Recibimos el valor seleccionado desde tu cotización. Al continuar, abrirás la página oficial
                de Stripe Checkout para completar el pago.
              </p>
            </div>

            <div className="payment-amount-box">
              <span className="pricing-label">Total a pagar</span>
              <strong className="payment-amount-value">{formatMoney(quote.totalUsd, currency)}</strong>
              <span className="payment-amount-meta">
                {horasTexto(quote.hours)} en total · Moneda {currency}
              </span>
            </div>

            <dl className="pricing-breakdown">
              <div>
                <dt>{horasTexto(quote.freeHours)} gratis</dt>
                <dd>{formatMoney(0, currency)}</dd>
              </div>
              <div>
                <dt>{horasTexto(quote.paidHours)} × {formatMoney(quote.pricePerHourUsd, currency)}</dt>
                <dd>{formatMoney(quote.totalUsd, currency)}</dd>
              </div>
              <div className="pricing-total">
                <dt>Total ({currency})</dt>
                <dd>{formatMoney(quote.totalUsd, currency)}</dd>
              </div>
            </dl>

            {!configStatus.configured && (
              <p className="pricing-error" role="alert">
                Configuración de Stripe incompleta. Verifica estas variables de entorno:{' '}
                <code>{configStatus.missingVariables.join(', ')}</code>.
              </p>
            )}

            <button
              type="button"
              className="button button-primary pricing-pay"
              disabled={!configStatus.configured || submitting}
              onClick={() => void handlePayWithStripe()}
            >
              {submitting
                ? 'Conectando con Stripe…'
                : `Ir a pagar ${formatMoney(quote.totalUsd, currency)} en Stripe`}
            </button>

            <p className="payment-footnote">
              Procesado por Stripe Checkout. OpenMind no almacena los datos de tu tarjeta.
            </p>
          </div>
        </GlowCard>
      </div>
    </section>
  )
}
