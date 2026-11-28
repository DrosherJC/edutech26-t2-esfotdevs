export const USAGE_PLAN = {
  freeHours: 3,
  pricePerHourUsd: 3,
  minHours: 1,
  maxHours: 40,
  currency: 'USD',
} as const

export interface UsageQuote {
  hours: number
  freeHours: number
  paidHours: number
  pricePerHourUsd: number
  totalUsd: number
  totalCents: number
}
