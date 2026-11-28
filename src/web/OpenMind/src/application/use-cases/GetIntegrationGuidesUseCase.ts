import type { IntegrationGuide } from '@domain/entities/IntegrationGuide'
import type { IntegrationGuideRepository } from '@domain/repositories/IntegrationGuideRepository'

export class GetIntegrationGuidesUseCase {
  private readonly integrationGuideRepository: IntegrationGuideRepository

  constructor(integrationGuideRepository: IntegrationGuideRepository) {
    this.integrationGuideRepository = integrationGuideRepository
  }

  execute(): readonly IntegrationGuide[] {
    return this.integrationGuideRepository.getAll()
  }
}
