import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import type { ForceGraphMethods as ForceGraph2DMethods, LinkObject as LinkObject2D, NodeObject as NodeObject2D } from 'react-force-graph-2d'
import ForceGraph3D from 'react-force-graph-3d'
import type { ForceGraphMethods as ForceGraph3DMethods, LinkObject as LinkObject3D, NodeObject as NodeObject3D } from 'react-force-graph-3d'
import * as THREE from 'three'
import type { GraphEdge, GraphNode, KnowledgeGraphData } from '@domain/entities/KnowledgeGraph'
import type { NoteType } from '@domain/entities/MemoryNote'
import type { Theme } from '@domain/entities/Theme'
import GlowCard from '@presentation/components/GlowCard'
import { useTheme } from '@presentation/theme/ThemeContext'
import { themeColor } from '@presentation/theme/themeColor'

type GraphDimension = '2d' | '3d'

interface KnowledgeGraphProps {
  graph: KnowledgeGraphData
  highlightedNoteIds: ReadonlySet<number> | null
  onSelectNote: (noteId: number) => void
  onSelectMateria: (materia: string) => void
}

const NODE_COLORS: Record<NoteType, string> = {
  concepto: '#c4a8f3',
  duda: '#f5b87a',
  fecha: '#f28ba8',
  ejercicio: '#7ee2b8',
  resumen: '#89c4f4',
}

const MATERIA_COLOR = '#9b6ef3'

function getNodeColor(node: GraphNode): string {
  if (node.kind === 'materia') return MATERIA_COLOR
  return node.noteType ? NODE_COLORS[node.noteType] : '#c4a8f3'
}

function endpointId(endpoint: string | number | { id?: string | number } | undefined): string {
  if (typeof endpoint === 'object' && endpoint !== null) return String(endpoint.id ?? '')
  return String(endpoint ?? '')
}

function createLabelSprite(text: string, isMateria: boolean, theme: Theme): THREE.Sprite {
  const shortText = text.length > 26 ? `${text.slice(0, 24)}…` : text
  const fontSize = isMateria ? 34 : 28
  const font = `${isMateria ? '600' : '400'} ${fontSize}px Inter, system-ui, sans-serif`

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.font = font
    const metrics = ctx.measureText(shortText)
    const paddingX = 18
    const paddingY = 10
    canvas.width = Math.ceil(metrics.width + paddingX * 2)
    canvas.height = Math.ceil(fontSize + paddingY * 2)

    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = themeColor(isMateria ? '#f7f4ff' : '#d8d2e8', theme)
    ctx.fillText(shortText, canvas.width / 2, canvas.height / 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.minFilter = THREE.LinearFilter
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)
  const scaleHeight = isMateria ? 7.5 : 5.8
  const aspect = canvas.height > 0 ? canvas.width / canvas.height : 1
  sprite.scale.set(scaleHeight * aspect, scaleHeight, 1)
  sprite.position.set(0, isMateria ? -11 : -8.5, 0)
  return sprite
}

export default function KnowledgeGraph({
  graph,
  highlightedNoteIds,
  onSelectNote,
  onSelectMateria,
}: KnowledgeGraphProps) {
  const theme = useTheme()
  const c = (hex: string) => themeColor(hex, theme)
  const stageRef = useRef<HTMLDivElement>(null)
  const fg2dRef = useRef<ForceGraph2DMethods<NodeObject2D<GraphNode>, LinkObject2D<GraphNode, GraphEdge>> | undefined>(undefined)
  const fg3dRef = useRef<ForceGraph3DMethods<NodeObject3D<GraphNode>, LinkObject3D<GraphNode, GraphEdge>> | undefined>(undefined)

  const [dimension, setDimension] = useState<GraphDimension>('3d')
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [size, setSize] = useState({ width: 720, height: 500 })

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.round(rect.width), height: Math.round(rect.height) })
      }
    }
    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const edge of graph.edges) {
      if (!map.has(edge.source)) map.set(edge.source, new Set())
      if (!map.has(edge.target)) map.set(edge.target, new Set())
      map.get(edge.source)?.add(edge.target)
      map.get(edge.target)?.add(edge.source)
    }
    return map
  }, [graph.edges])

  const graphData = useMemo(
    () => ({
      nodes: graph.nodes.map((node) => ({ ...node })),
      links: graph.edges.map((edge) => ({ ...edge })),
    }),
    [graph.edges, graph.nodes],
  )

  const activeNeighbors = hoveredId ? adjacency.get(hoveredId) : null

  function isNodeEmphasized(node: GraphNode): boolean {
    if (highlightedNoteIds) {
      if (node.kind === 'nota') return node.noteId !== undefined && highlightedNoteIds.has(node.noteId)
      return true
    }
    if (!hoveredId) return true
    return node.id === hoveredId || Boolean(activeNeighbors?.has(node.id))
  }

  function handleNodeClick(node: GraphNode) {
    if (node.kind === 'nota' && node.noteId !== undefined) {
      onSelectNote(node.noteId)
    } else if (node.kind === 'materia') {
      onSelectMateria(node.materia)
    }
  }

  function handleZoom(factor: number) {
    if (dimension === '2d') {
      const fg = fg2dRef.current
      if (!fg) return
      const current = fg.zoom()
      fg.zoom(Math.min(6, Math.max(0.4, current * factor)), 250)
    } else {
      const fg = fg3dRef.current
      if (!fg) return
      const pos = fg.camera().position
      fg.cameraPosition(
        { x: pos.x / factor, y: pos.y / factor, z: pos.z / factor },
        undefined,
        250,
      )
    }
  }

  function handleCenter() {
    if (dimension === '2d') {
      fg2dRef.current?.zoomToFit(400, 48)
    } else {
      fg3dRef.current?.zoomToFit(400, 48)
    }
  }

  const render3DNodeLabel = useCallback(
    (node: NodeObject3D<GraphNode>) => createLabelSprite(node.label, node.kind === 'materia', theme),
    [theme],
  )

  return (
    <GlowCard className="memory-graph-card" bodyClassName="memory-graph-body">
      <div className="memory-graph-topbar">
        <div className="memory-graph-legend" aria-label="Leyenda del grafo">
          <span><i style={{ background: c(MATERIA_COLOR) }} /> Materia</span>
          <span><i style={{ background: c(NODE_COLORS.concepto) }} /> Concepto</span>
          <span><i style={{ background: c(NODE_COLORS.duda) }} /> Duda</span>
          <span><i style={{ background: c(NODE_COLORS.fecha) }} /> Fecha</span>
          <span><i style={{ background: c(NODE_COLORS.ejercicio) }} /> Ejercicio</span>
          <span><i style={{ background: c(NODE_COLORS.resumen) }} /> Resumen</span>
        </div>

        <div className="memory-graph-controls">
          <div className="memory-dim-toggle" role="group" aria-label="Modo del grafo">
            <button
              type="button"
              aria-pressed={dimension === '2d'}
              onClick={() => setDimension('2d')}
            >
              2D
            </button>
            <button
              type="button"
              aria-pressed={dimension === '3d'}
              onClick={() => setDimension('3d')}
            >
              3D
            </button>
          </div>
          <div className="memory-zoom-group" role="group" aria-label="Controles de zoom">
            <button type="button" onClick={() => handleZoom(0.8)} aria-label="Alejar grafo">−</button>
            <button type="button" onClick={() => handleZoom(1.25)} aria-label="Acercar grafo">+</button>
          </div>
          <button type="button" className="memory-graph-reset" onClick={handleCenter}>
            Centrar
          </button>
        </div>
      </div>

      <div ref={stageRef} className="memory-graph-stage">
        {dimension === '2d' ? (
          <ForceGraph2D<GraphNode, GraphEdge>
            ref={fg2dRef}
            width={size.width}
            height={size.height}
            graphData={graphData}
            backgroundColor="rgba(0,0,0,0)"
            nodeLabel={(node) => `${node.label} (${node.materia})`}
            nodeVal={(node) => (node.kind === 'materia' ? 8 + node.degree : 3 + node.degree * 0.6)}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const x = node.x ?? 0
              const y = node.y ?? 0
              const radius = node.kind === 'materia' ? 9 + Math.min(node.degree, 5) : 5 + Math.min(node.degree, 4) * 0.7
              const color = c(getNodeColor(node))
              const emphasized = isNodeEmphasized(node)
              const isHovered = hoveredId === node.id

              ctx.save()
              ctx.globalAlpha = emphasized ? 1 : 0.2

              if (isHovered || node.kind === 'materia') {
                ctx.beginPath()
                ctx.arc(x, y, radius + 4, 0, Math.PI * 2)
                ctx.fillStyle = `${color}33`
                ctx.fill()
              }

              ctx.beginPath()
              ctx.arc(x, y, radius, 0, Math.PI * 2)
              ctx.fillStyle = color
              ctx.fill()

              if (isHovered) {
                ctx.lineWidth = 1.8 / globalScale
                ctx.strokeStyle = c('#ffffff')
                ctx.stroke()
              }

              const fontSize = (node.kind === 'materia' ? 12 : 10.5) / Math.max(globalScale, 0.75)
              ctx.font = `${node.kind === 'materia' ? '600' : '400'} ${fontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = 'center'
              ctx.textBaseline = 'top'
              ctx.fillStyle = node.kind === 'materia' || isHovered ? c('#f3f1fa') : c('#c6c1d4')
              const shortLabel = node.label.length > 26 ? `${node.label.slice(0, 24)}…` : node.label
              ctx.fillText(shortLabel, x, y + radius + 5 / globalScale)
              ctx.restore()
            }}
            linkColor={(link) => {
              const s = endpointId(link.source)
              const t = endpointId(link.target)
              const touches = hoveredId !== null && (s === hoveredId || t === hoveredId)
              if (touches) return c('#c4a8f3cc')
              if (hoveredId !== null) return c('#ffffff10')
              return link.kind === 'concepto' ? c('#c4a8f344') : c('#ffffff26')
            }}
            linkWidth={(link) => {
              const s = endpointId(link.source)
              const t = endpointId(link.target)
              return hoveredId !== null && (s === hoveredId || t === hoveredId) ? 1.8 : 1
            }}
            linkDirectionalParticles={(link) => {
              const s = endpointId(link.source)
              const t = endpointId(link.target)
              return hoveredId !== null && (s === hoveredId || t === hoveredId) ? 2 : 0
            }}
            linkDirectionalParticleWidth={2.5}
            linkDirectionalParticleColor={() => c('#d8c2ff')}
            onNodeClick={(node) => handleNodeClick(node)}
            onNodeHover={(node) => setHoveredId(node ? node.id : null)}
            cooldownTicks={100}
          />
        ) : (
          <ForceGraph3D<GraphNode, GraphEdge>
            ref={fg3dRef}
            width={size.width}
            height={size.height}
            graphData={graphData}
            backgroundColor="rgba(0,0,0,0)"
            showNavInfo={false}
            nodeLabel={(node) => `${node.label} · ${node.materia}`}
            nodeVal={(node) => (node.kind === 'materia' ? 10 + node.degree * 1.5 : 3.5 + node.degree * 0.7)}
            nodeOpacity={0.92}
            nodeColor={(node) => {
              const base = c(getNodeColor(node))
              return isNodeEmphasized(node) ? base : c('#3a3548')
            }}
            nodeThreeObjectExtend={true}
            nodeThreeObject={render3DNodeLabel}
            linkColor={(link) => {
              const s = endpointId(link.source)
              const t = endpointId(link.target)
              const touches = hoveredId !== null && (s === hoveredId || t === hoveredId)
              if (touches) return c('#d4bdfb')
              return link.kind === 'concepto' ? c('#a984f2') : c('#6c6582')
            }}
            linkOpacity={0.42}
            linkWidth={(link) => {
              const s = endpointId(link.source)
              const t = endpointId(link.target)
              return hoveredId !== null && (s === hoveredId || t === hoveredId) ? 2 : 0.9
            }}
            linkDirectionalParticles={(link) => (link.kind === 'concepto' ? 1 : 0)}
            linkDirectionalParticleWidth={1.6}
            linkDirectionalParticleSpeed={0.004}
            linkDirectionalParticleColor={() => c('#c4a8f3')}
            onNodeClick={(node) => handleNodeClick(node)}
            onNodeHover={(node) => setHoveredId(node ? node.id : null)}
          />
        )}
      </div>
    </GlowCard>
  )
}
