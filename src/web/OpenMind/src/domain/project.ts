export interface LimitationItem {
  title: string
  description: string
}

export interface ProjectInfo {
  name: string
  principle: string
  description: string
  tools: readonly { name: string; description: string }[]
  providers: readonly string[]
  limitations: readonly LimitationItem[]
}

export interface IntegrationGuide {
  title: string
  description: string
  steps: readonly string[]
}

export interface ChatGptGuideStep {
  title: string
  description: string
}
