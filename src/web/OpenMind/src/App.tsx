import { getConnectClients, getIntegrationGuides, getProjectInfo } from './application/projectSelectors'
import { connectClients, integrationGuides, projectInfo } from './infrastructure/projectData'
import HomePage from './presentation/HomePage'
import './App.css'

export default function App() {
  return (
    <HomePage
      project={getProjectInfo(projectInfo)}
      guides={getIntegrationGuides(integrationGuides)}
      clients={getConnectClients(connectClients)}
    />
  )
}
