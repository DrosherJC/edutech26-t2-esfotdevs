import type { PaymentConfigStatus, PaymentSessionResult } from '@domain/entities/Payment'
import type { PaymentGateway } from '@domain/repositories/PaymentGateway'

export class PendingPaymentGateway implements PaymentGateway {
  getConfigStatus(): PaymentConfigStatus {
    return {
      configured: false,
      mode: 'unconfigured',
      currency: 'USD',
      checkoutEndpoint: '',
      missingVariables: ['VITE_STRIPE_PUBLISHABLE_KEY', 'VITE_STRIPE_CHECKOUT_URL', 'VITE_STRIPE_CURRENCY'],
    }
  }

  hasCheckoutReturn(): boolean {
    return false
  }

  async startCheckout(): Promise<void> {
    throw new Error('El pago con Stripe todavía se está integrando.')
  }

  async resolveCheckoutReturn(): Promise<PaymentSessionResult | null> {
    return null
  }

  clearCheckoutReturn(): void {}
}
