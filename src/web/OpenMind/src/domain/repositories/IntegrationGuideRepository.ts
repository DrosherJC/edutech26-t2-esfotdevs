import type { IntegrationGuide } from '@domain/entities/IntegrationGuide'

export interface IntegrationGuideRepository {
  getAll(): readonly IntegrationGuide[]
}
