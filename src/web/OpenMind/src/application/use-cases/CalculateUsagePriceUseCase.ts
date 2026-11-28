import { USAGE_PLAN } from '@domain/entities/UsagePlan'
import type { UsageQuote } from '@domain/entities/UsagePlan'

// Las horas gratis son diarias y no se compran: aquí solo se cotizan horas extra.
export class CalculateUsagePriceUseCase {
  execute(requestedHours: number): UsageQuote {
    const hours = Math.min(USAGE_PLAN.maxHours, Math.max(USAGE_PLAN.minHours, Math.round(requestedHours) || USAGE_PLAN.minHours))
    const totalCents = hours * USAGE_PLAN.pricePerHourUsd * 100

    return {
      hours,
      freeHours: 0,
      paidHours: hours,
      pricePerHourUsd: USAGE_PLAN.pricePerHourUsd,
      totalUsd: totalCents / 100,
      totalCents,
    }
  }
}
