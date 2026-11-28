export interface LimitationItem {
  title: string
  description: string
}

export interface ProjectTool {
  name: string
  description: string
}

export interface ProjectInfo {
  name: string
  principle: string
  description: string
  mcpUrl: string
  repoUrl: string
  tools: readonly ProjectTool[]
  providers: readonly string[]
  limitations: readonly LimitationItem[]
}
