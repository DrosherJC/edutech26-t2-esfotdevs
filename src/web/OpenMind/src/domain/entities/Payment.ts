export type PaymentOutcomeStatus = 'success' | 'error'

export type StripeMode = 'test' | 'live' | 'unconfigured'

export interface PaymentConfigStatus {
  configured: boolean
  mode: StripeMode
  currency: string
  checkoutEndpoint: string
  missingVariables: readonly string[]
}

export interface PaymentSessionResult {
  status: PaymentOutcomeStatus
  title: string
  message: string
  sessionId?: string
  amountCents?: number
  currency?: string
  paidHours?: number
  totalHours?: number
  creditedHours?: number
}
