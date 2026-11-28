import type { PaymentConfigStatus, PaymentSessionResult } from '@domain/entities/Payment'
import type { UsageQuote } from '@domain/entities/UsagePlan'

export interface PaymentGateway {
  getConfigStatus(): PaymentConfigStatus
  hasCheckoutReturn(): boolean
  startCheckout(quote: UsageQuote): Promise<void>
  resolveCheckoutReturn(): Promise<PaymentSessionResult | null>
  clearCheckoutReturn(): void
}
