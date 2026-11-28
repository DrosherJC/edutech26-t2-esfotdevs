import type { PaymentConfigStatus, PaymentSessionResult } from '@domain/entities/Payment'
import type { UsageCheckout } from '@domain/entities/UsagePlan'

export interface PaymentGateway {
  getConfigStatus(): PaymentConfigStatus
  hasCheckoutReturn(): boolean
  startCheckout(checkout: UsageCheckout): Promise<void>
  resolveCheckoutReturn(): Promise<PaymentSessionResult | null>
  clearCheckoutReturn(): void
}
