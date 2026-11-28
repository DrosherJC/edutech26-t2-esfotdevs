import type { ProjectInfo } from '@domain/entities/ProjectInfo'
import type { ProjectRepository } from '@domain/repositories/ProjectRepository'

export class GetProjectInfoUseCase {
  private readonly projectRepository: ProjectRepository

  constructor(projectRepository: ProjectRepository) {
    this.projectRepository = projectRepository
  }

  execute(): ProjectInfo {
    return this.projectRepository.getProjectInfo()
  }
}
