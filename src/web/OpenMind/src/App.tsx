import { getChatGptGuideSteps, getIntegrationGuides, getProjectInfo } from './application/projectSelectors'
import { chatGptGuideSteps, integrationGuides, projectInfo } from './infrastructure/projectData'
import HomePage from './presentation/HomePage'
import './App.css'

export default function App() {
  return (
    <HomePage
      project={getProjectInfo(projectInfo)}
      guides={getIntegrationGuides(integrationGuides)}
      chatGptSteps={getChatGptGuideSteps(chatGptGuideSteps)}
    />
  )
}
