import type { NoteSource, NoteType } from '@domain/entities/MemoryNote'

export type GraphNodeKind = 'materia' | 'nota'

export type GraphEdgeKind = 'materia' | 'concepto'

export interface GraphNode {
  id: string
  label: string
  kind: GraphNodeKind
  materia: string
  noteId?: number
  noteType?: NoteType
  fuente?: NoteSource
  degree: number
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  kind: GraphEdgeKind
  label?: string
}

export interface KnowledgeGraphData {
  nodes: readonly GraphNode[]
  edges: readonly GraphEdge[]
}
