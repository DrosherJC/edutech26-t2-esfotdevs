export interface LimitationItem {
  title: string
  description: string
}

export interface ProjectInfo {
  name: string
  principle: string
  description: string
  mcpUrl: string
  repoUrl: string
  tools: readonly { name: string; description: string }[]
  providers: readonly string[]
  limitations: readonly LimitationItem[]
}

export interface IntegrationGuide {
  title: string
  description: string
  steps: readonly string[]
}

export interface ConnectClient {
  id: string
  name: string
  steps: readonly string[]
  snippet?: string
  note?: { text: string; href?: string; linkLabel?: string }
}
