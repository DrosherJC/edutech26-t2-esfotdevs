import type { UsageQuote } from '@domain/entities/UsagePlan'

export interface PaymentGateway {
  startCheckout(quote: UsageQuote): Promise<void>
}
