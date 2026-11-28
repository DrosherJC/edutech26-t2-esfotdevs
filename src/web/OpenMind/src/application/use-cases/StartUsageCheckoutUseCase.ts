import type { UsageQuote } from '@domain/entities/UsagePlan'
import type { PaymentGateway } from '@domain/repositories/PaymentGateway'

export class StartUsageCheckoutUseCase {
  private readonly paymentGateway: PaymentGateway

  constructor(paymentGateway: PaymentGateway) {
    this.paymentGateway = paymentGateway
  }

  async execute(quote: UsageQuote): Promise<void> {
    if (quote.paidHours === 0) throw new Error('Tus primeras horas son gratis: no hay nada que pagar.')
    await this.paymentGateway.startCheckout(quote)
  }
}
