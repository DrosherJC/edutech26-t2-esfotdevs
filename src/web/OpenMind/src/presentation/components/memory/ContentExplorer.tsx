import { useState } from 'react'
import type { CSSProperties } from 'react'
import type { ContentFolderNode, ContentTreeNode } from '@domain/entities/ContentTree'
import GlowCard from '@presentation/components/GlowCard'

interface ContentExplorerProps {
  tree: readonly ContentTreeNode[]
  totalNotes: number
  selectedFolderPath: string | null
  openedNoteId: number | null
  onSelectFolder: (path: string | null) => void
  onSelectFile: (noteId: number, folderPath: string | null) => void
}

function collectInitialExpanded(nodes: readonly ContentTreeNode[]): Record<string, boolean> {
  const expanded: Record<string, boolean> = {}
  for (const node of nodes) {
    if (node.kind === 'folder') {
      expanded[node.path] = true
    }
  }
  return expanded
}

function parentFolderOf(filePath: string): string | null {
  const idx = filePath.lastIndexOf('/')
  return idx > 0 ? filePath.slice(0, idx) : null
}

function formatFolderLabel(name: string): string {
  return name.replace(/-/g, ' ')
}

export default function ContentExplorer({
  tree,
  totalNotes,
  selectedFolderPath,
  openedNoteId,
  onSelectFolder,
  onSelectFile,
}: ContentExplorerProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    collectInitialExpanded(tree),
  )

  function toggleFolder(path: string) {
    setExpanded((prev) => ({ ...prev, [path]: !prev[path] }))
  }

  function handleFolderClick(folder: ContentFolderNode) {
    setExpanded((prev) => ({ ...prev, [folder.path]: true }))
    onSelectFolder(folder.path)
  }

  function renderNodes(nodes: readonly ContentTreeNode[], depth: number) {
    return (
      <ul className="content-tree-list" style={{ '--tree-depth': depth } as CSSProperties}>
        {nodes.map((node) => {
          if (node.kind === 'folder') {
            const isOpen = Boolean(expanded[node.path])
            const isActive = openedNoteId === null && selectedFolderPath === node.path
            return (
              <li key={node.path} className="content-tree-item">
                <div className="content-folder-row" data-active={isActive}>
                  <button
                    type="button"
                    className="content-folder-chevron"
                    aria-label={isOpen ? `Contraer ${node.name}` : `Expandir ${node.name}`}
                    aria-expanded={isOpen}
                    onClick={() => toggleFolder(node.path)}
                  >
                    {isOpen ? '▾' : '▸'}
                  </button>
                  <button
                    type="button"
                    className="content-folder-btn"
                    onClick={() => handleFolderClick(node)}
                  >
                    <span className="content-folder-name">{formatFolderLabel(node.name)}</span>
                    <span className="memory-topic-count">{node.count}</span>
                  </button>
                </div>
                {isOpen && node.children.length > 0 && renderNodes(node.children, depth + 1)}
              </li>
            )
          }

          const isSelectedFile = openedNoteId === node.noteId
          return (
            <li key={node.path} className="content-tree-item">
              <button
                type="button"
                className="content-file-btn"
                data-active={isSelectedFile}
                title={node.title}
                onClick={() => onSelectFile(node.noteId, parentFolderOf(node.path))}
              >
                <span className="content-file-dot" aria-hidden="true" />
                <span className="content-file-name">{node.name}</span>
              </button>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <aside className="memory-sidebar" aria-label="Explorador de contenido">
      <GlowCard className="memory-panel-card">
        <h3 className="memory-panel-title">Contenido</h3>

        <button
          type="button"
          className="memory-topic-btn content-root-btn"
          data-active={openedNoteId === null && selectedFolderPath === null}
          onClick={() => onSelectFolder(null)}
        >
          <span>Todo el contenido</span>
          <span className="memory-topic-count">{totalNotes}</span>
        </button>

        <nav className="content-tree" aria-label="Carpetas y archivos">
          {renderNodes(tree, 0)}
        </nav>
      </GlowCard>
    </aside>
  )
}
