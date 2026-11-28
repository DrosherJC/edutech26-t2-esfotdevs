import type { ConnectClient, IntegrationGuide, ProjectInfo } from '../domain/project'

export const getProjectInfo = (project: ProjectInfo): ProjectInfo => project

export const getIntegrationGuides = (guides: readonly IntegrationGuide[]): readonly IntegrationGuide[] => guides

export const getConnectClients = (clients: readonly ConnectClient[]): readonly ConnectClient[] => clients
