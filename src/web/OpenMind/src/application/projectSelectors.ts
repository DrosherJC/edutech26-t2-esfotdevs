import type { ChatGptGuideStep, IntegrationGuide, ProjectInfo } from '../domain/project'

export const getProjectInfo = (project: ProjectInfo): ProjectInfo => project

export const getIntegrationGuides = (guides: readonly IntegrationGuide[]): readonly IntegrationGuide[] => guides

export const getChatGptGuideSteps = (steps: readonly ChatGptGuideStep[]): readonly ChatGptGuideStep[] => steps
