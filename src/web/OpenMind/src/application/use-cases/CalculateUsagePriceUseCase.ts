import { USAGE_PLAN } from '@domain/entities/UsagePlan'
import type { UsageQuote } from '@domain/entities/UsagePlan'

export class CalculateUsagePriceUseCase {
  execute(requestedHours: number): UsageQuote {
    const hours = Math.min(USAGE_PLAN.maxHours, Math.max(USAGE_PLAN.minHours, Math.round(requestedHours) || USAGE_PLAN.minHours))
    const freeHours = Math.min(hours, USAGE_PLAN.freeHours)
    const paidHours = hours - freeHours
    const totalCents = paidHours * USAGE_PLAN.pricePerHourUsd * 100

    return {
      hours,
      freeHours,
      paidHours,
      pricePerHourUsd: USAGE_PLAN.pricePerHourUsd,
      totalUsd: totalCents / 100,
      totalCents,
    }
  }
}
