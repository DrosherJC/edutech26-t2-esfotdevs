import type { ProjectInfo } from '@domain/entities/ProjectInfo'
import type { ProjectRepository } from '@domain/repositories/ProjectRepository'
import { projectInfo } from '@infrastructure/data/projectData'

export class StaticProjectRepository implements ProjectRepository {
  getProjectInfo(): ProjectInfo {
    return projectInfo
  }
}
