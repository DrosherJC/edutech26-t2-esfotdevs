import type { PaymentConfigStatus, StripeMode } from '@domain/entities/Payment'

export interface StripeClientConfig {
  publishableKey: string
  checkoutEndpoint: string
  currency: string
  status: PaymentConfigStatus
}

function resolveStripeMode(publishableKey: string): StripeMode {
  if (publishableKey.startsWith('pk_test_')) return 'test'
  if (publishableKey.startsWith('pk_live_')) return 'live'
  return 'unconfigured'
}

export function getStripeClientConfig(): StripeClientConfig {
  const publishableKey = (import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? '').trim()
  const checkoutEndpoint = (import.meta.env.VITE_STRIPE_CHECKOUT_URL ?? '').trim()
  const rawCurrency = (import.meta.env.VITE_STRIPE_CURRENCY ?? '').trim().toLowerCase()

  const missingVariables: string[] = []
  const mode = resolveStripeMode(publishableKey)

  if (mode === 'unconfigured') {
    missingVariables.push('VITE_STRIPE_PUBLISHABLE_KEY')
  }
  if (!checkoutEndpoint) {
    missingVariables.push('VITE_STRIPE_CHECKOUT_URL')
  }
  if (!/^[a-z]{3}$/.test(rawCurrency)) {
    missingVariables.push('VITE_STRIPE_CURRENCY')
  }

  const currency = /^[a-z]{3}$/.test(rawCurrency) ? rawCurrency : 'usd'

  return {
    publishableKey,
    checkoutEndpoint,
    currency,
    status: {
      configured: missingVariables.length === 0,
      mode,
      currency: currency.toUpperCase(),
      checkoutEndpoint,
      missingVariables,
    },
  }
}
