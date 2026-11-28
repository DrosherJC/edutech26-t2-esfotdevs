import type { PaymentSessionResult } from '@domain/entities/Payment'
import type { PaymentGateway } from '@domain/repositories/PaymentGateway'

export class ResolvePaymentReturnUseCase {
  private readonly paymentGateway: PaymentGateway

  constructor(paymentGateway: PaymentGateway) {
    this.paymentGateway = paymentGateway
  }

  hasPendingReturn(): boolean {
    return this.paymentGateway.hasCheckoutReturn()
  }

  execute(): Promise<PaymentSessionResult | null> {
    return this.paymentGateway.resolveCheckoutReturn()
  }

  clear(): void {
    this.paymentGateway.clearCheckoutReturn()
  }
}
