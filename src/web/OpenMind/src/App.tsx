import { BuildContentTreeUseCase } from '@application/use-cases/BuildContentTreeUseCase'
import { BuildKnowledgeGraphUseCase } from '@application/use-cases/BuildKnowledgeGraphUseCase'
import { GetConnectClientsUseCase } from '@application/use-cases/GetConnectClientsUseCase'
import { GetIntegrationGuidesUseCase } from '@application/use-cases/GetIntegrationGuidesUseCase'
import { GetProjectInfoUseCase } from '@application/use-cases/GetProjectInfoUseCase'
import { GetStudentMemoryUseCase } from '@application/use-cases/GetStudentMemoryUseCase'
import { MockMemoryRepository } from '@infrastructure/repositories/MockMemoryRepository'
import { StaticConnectClientRepository } from '@infrastructure/repositories/StaticConnectClientRepository'
import { StaticIntegrationGuideRepository } from '@infrastructure/repositories/StaticIntegrationGuideRepository'
import { StaticProjectRepository } from '@infrastructure/repositories/StaticProjectRepository'
import HomePage from '@presentation/pages/HomePage'
import './App.css'

const getProjectInfoUseCase = new GetProjectInfoUseCase(new StaticProjectRepository())
const getIntegrationGuidesUseCase = new GetIntegrationGuidesUseCase(new StaticIntegrationGuideRepository())
const getConnectClientsUseCase = new GetConnectClientsUseCase(new StaticConnectClientRepository())
const getStudentMemoryUseCase = new GetStudentMemoryUseCase(new MockMemoryRepository())
const buildKnowledgeGraphUseCase = new BuildKnowledgeGraphUseCase()
const buildContentTreeUseCase = new BuildContentTreeUseCase()

export default function App() {
  return (
    <HomePage
      project={getProjectInfoUseCase.execute()}
      guides={getIntegrationGuidesUseCase.execute()}
      clients={getConnectClientsUseCase.execute()}
      getStudentMemoryUseCase={getStudentMemoryUseCase}
      buildKnowledgeGraphUseCase={buildKnowledgeGraphUseCase}
      buildContentTreeUseCase={buildContentTreeUseCase}
    />
  )
}
