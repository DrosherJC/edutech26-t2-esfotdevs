import type { PaymentConfigStatus } from '@domain/entities/Payment'
import type { PaymentGateway } from '@domain/repositories/PaymentGateway'

export class GetPaymentGatewayStatusUseCase {
  private readonly paymentGateway: PaymentGateway

  constructor(paymentGateway: PaymentGateway) {
    this.paymentGateway = paymentGateway
  }

  execute(): PaymentConfigStatus {
    return this.paymentGateway.getConfigStatus()
  }
}
