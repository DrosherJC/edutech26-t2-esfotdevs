import type { IntegrationGuide } from '@domain/entities/IntegrationGuide'
import type { IntegrationGuideRepository } from '@domain/repositories/IntegrationGuideRepository'
import { integrationGuides } from '@infrastructure/data/projectData'

export class StaticIntegrationGuideRepository implements IntegrationGuideRepository {
  getAll(): readonly IntegrationGuide[] {
    return integrationGuides
  }
}
