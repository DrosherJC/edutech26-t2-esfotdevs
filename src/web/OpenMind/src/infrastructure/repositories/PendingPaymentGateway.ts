import type { PaymentGateway } from '@domain/repositories/PaymentGateway'

export class PendingPaymentGateway implements PaymentGateway {
  async startCheckout(): Promise<void> {
    throw new Error('El pago con Stripe todavía se está integrando.')
  }
}
