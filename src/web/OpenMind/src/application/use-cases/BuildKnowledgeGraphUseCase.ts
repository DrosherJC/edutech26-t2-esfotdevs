import type { GraphEdge, GraphNode, KnowledgeGraphData } from '@domain/entities/KnowledgeGraph'
import type { MemoryNote } from '@domain/entities/MemoryNote'

function normalizeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export class BuildKnowledgeGraphUseCase {
  execute(notes: readonly MemoryNote[]): KnowledgeGraphData {
    const nodeMap = new Map<string, GraphNode>()
    const edgeMap = new Map<string, GraphEdge>()

    const addEdge = (source: string, target: string, kind: GraphEdge['kind'], label?: string) => {
      if (source === target) return
      const [a, b] = source < target ? [source, target] : [target, source]
      const id = `${a}__${b}`
      if (edgeMap.has(id)) return
      edgeMap.set(id, { id, source: a, target: b, kind, label })
    }

    for (const note of notes) {
      const materiaId = `materia:${normalizeKey(note.materia)}`
      if (!nodeMap.has(materiaId)) {
        nodeMap.set(materiaId, {
          id: materiaId,
          label: note.materia,
          kind: 'materia',
          materia: note.materia,
          degree: 0,
        })
      }

      const noteId = `nota:${note.id}`
      nodeMap.set(noteId, {
        id: noteId,
        label: note.title,
        kind: 'nota',
        materia: note.materia,
        noteId: note.id,
        noteType: note.tipo,
        fuente: note.fuente,
        degree: 0,
      })

      addEdge(materiaId, noteId, 'materia')
    }

    const titleIndex = new Map<string, string>()
    const conceptIndex = new Map<string, { label: string; noteIds: string[] }>()

    for (const note of notes) {
      const noteNodeId = `nota:${note.id}`
      const titleKey = normalizeKey(note.title)
      if (titleKey) titleIndex.set(titleKey, noteNodeId)

      for (const concept of note.conceptos) {
        const key = normalizeKey(concept)
        if (!key) continue
        const existing = conceptIndex.get(key)
        if (existing) {
          existing.noteIds.push(noteNodeId)
        } else {
          conceptIndex.set(key, { label: concept, noteIds: [noteNodeId] })
        }
      }
    }

    for (const note of notes) {
      const sourceId = `nota:${note.id}`
      for (const concept of note.conceptos) {
        const key = normalizeKey(concept)
        if (!key) continue
        const targetByTitle = titleIndex.get(key)
        if (targetByTitle && targetByTitle !== sourceId) {
          addEdge(sourceId, targetByTitle, 'concepto', concept)
        }
      }
    }

    for (const { label, noteIds } of conceptIndex.values()) {
      for (let i = 0; i < noteIds.length; i += 1) {
        for (let j = i + 1; j < noteIds.length; j += 1) {
          addEdge(noteIds[i], noteIds[j], 'concepto', label)
        }
      }
    }

    const degreeCounts = new Map<string, number>()
    for (const edge of edgeMap.values()) {
      degreeCounts.set(edge.source, (degreeCounts.get(edge.source) ?? 0) + 1)
      degreeCounts.set(edge.target, (degreeCounts.get(edge.target) ?? 0) + 1)
    }

    const nodes: GraphNode[] = Array.from(nodeMap.values()).map((node) => ({
      ...node,
      degree: degreeCounts.get(node.id) ?? 0,
    }))

    return {
      nodes,
      edges: Array.from(edgeMap.values()),
    }
  }
}
