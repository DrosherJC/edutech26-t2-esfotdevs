import { BuildContentTreeUseCase } from '@application/use-cases/BuildContentTreeUseCase'
import { BuildKnowledgeGraphUseCase } from '@application/use-cases/BuildKnowledgeGraphUseCase'
import { CalculateUsagePriceUseCase } from '@application/use-cases/CalculateUsagePriceUseCase'
import { GetPaymentGatewayStatusUseCase } from '@application/use-cases/GetPaymentGatewayStatusUseCase'
import { ResolvePaymentReturnUseCase } from '@application/use-cases/ResolvePaymentReturnUseCase'
import { StartUsageCheckoutUseCase } from '@application/use-cases/StartUsageCheckoutUseCase'
import { GetConnectClientsUseCase } from '@application/use-cases/GetConnectClientsUseCase'
import { GetIntegrationGuidesUseCase } from '@application/use-cases/GetIntegrationGuidesUseCase'
import { GetProjectInfoUseCase } from '@application/use-cases/GetProjectInfoUseCase'
import { GetUsageBalanceUseCase } from '@application/use-cases/GetUsageBalanceUseCase'
import { GetStudentMemoryUseCase } from '@application/use-cases/GetStudentMemoryUseCase'
import { StudentSessionUseCase } from '@application/use-cases/StudentSessionUseCase'
import { StaticConnectClientRepository } from '@infrastructure/repositories/StaticConnectClientRepository'
import { StaticIntegrationGuideRepository } from '@infrastructure/repositories/StaticIntegrationGuideRepository'
import { StaticProjectRepository } from '@infrastructure/repositories/StaticProjectRepository'
import { StripePaymentGateway } from '@infrastructure/repositories/StripePaymentGateway'
import { SupabaseAuthRepository } from '@infrastructure/repositories/SupabaseAuthRepository'
import { SupabaseMemoryRepository } from '@infrastructure/repositories/SupabaseMemoryRepository'
import { SupabaseUsageRepository } from '@infrastructure/repositories/SupabaseUsageRepository'
import HomePage from '@presentation/pages/HomePage'
import './App.css'

const getProjectInfoUseCase = new GetProjectInfoUseCase(new StaticProjectRepository())
const getIntegrationGuidesUseCase = new GetIntegrationGuidesUseCase(new StaticIntegrationGuideRepository())
const getConnectClientsUseCase = new GetConnectClientsUseCase(new StaticConnectClientRepository())
const getStudentMemoryUseCase = new GetStudentMemoryUseCase(new SupabaseMemoryRepository())
const authRepository = new SupabaseAuthRepository()
const studentSessionUseCase = new StudentSessionUseCase(authRepository)
const buildKnowledgeGraphUseCase = new BuildKnowledgeGraphUseCase()
const buildContentTreeUseCase = new BuildContentTreeUseCase()
const calculateUsagePriceUseCase = new CalculateUsagePriceUseCase()
const paymentGateway = new StripePaymentGateway()
const startUsageCheckoutUseCase = new StartUsageCheckoutUseCase(paymentGateway, authRepository)
const getPaymentGatewayStatusUseCase = new GetPaymentGatewayStatusUseCase(paymentGateway)
const resolvePaymentReturnUseCase = new ResolvePaymentReturnUseCase(paymentGateway)
const getUsageBalanceUseCase = new GetUsageBalanceUseCase(new SupabaseUsageRepository())

export default function App() {
  return (
    <HomePage
      project={getProjectInfoUseCase.execute()}
      guides={getIntegrationGuidesUseCase.execute()}
      clients={getConnectClientsUseCase.execute()}
      getStudentMemoryUseCase={getStudentMemoryUseCase}
      studentSessionUseCase={studentSessionUseCase}
      buildKnowledgeGraphUseCase={buildKnowledgeGraphUseCase}
      buildContentTreeUseCase={buildContentTreeUseCase}
      calculateUsagePriceUseCase={calculateUsagePriceUseCase}
      startUsageCheckoutUseCase={startUsageCheckoutUseCase}
      getPaymentGatewayStatusUseCase={getPaymentGatewayStatusUseCase}
      resolvePaymentReturnUseCase={resolvePaymentReturnUseCase}
      getUsageBalanceUseCase={getUsageBalanceUseCase}
    />
  )
}
