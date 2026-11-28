import type { ProjectInfo } from '@domain/entities/ProjectInfo'

export interface ProjectRepository {
  getProjectInfo(): ProjectInfo
}
