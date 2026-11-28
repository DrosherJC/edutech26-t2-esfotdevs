import { GetConnectClientsUseCase } from '@application/use-cases/GetConnectClientsUseCase'
import { GetIntegrationGuidesUseCase } from '@application/use-cases/GetIntegrationGuidesUseCase'
import { GetProjectInfoUseCase } from '@application/use-cases/GetProjectInfoUseCase'
import { StaticConnectClientRepository } from '@infrastructure/repositories/StaticConnectClientRepository'
import { StaticIntegrationGuideRepository } from '@infrastructure/repositories/StaticIntegrationGuideRepository'
import { StaticProjectRepository } from '@infrastructure/repositories/StaticProjectRepository'
import HomePage from '@presentation/pages/HomePage'
import './App.css'

const getProjectInfoUseCase = new GetProjectInfoUseCase(new StaticProjectRepository())
const getIntegrationGuidesUseCase = new GetIntegrationGuidesUseCase(new StaticIntegrationGuideRepository())
const getConnectClientsUseCase = new GetConnectClientsUseCase(new StaticConnectClientRepository())

export default function App() {
  return (
    <HomePage
      project={getProjectInfoUseCase.execute()}
      guides={getIntegrationGuidesUseCase.execute()}
      clients={getConnectClientsUseCase.execute()}
    />
  )
}
