import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { BuildContentTreeUseCase } from '@application/use-cases/BuildContentTreeUseCase'
import type { BuildKnowledgeGraphUseCase } from '@application/use-cases/BuildKnowledgeGraphUseCase'
import type { StudentMemory } from '@domain/entities/StudentMemory'
import ContentExplorer from '@presentation/components/memory/ContentExplorer'
import KnowledgeGraph from '@presentation/components/memory/KnowledgeGraph'
import MemoryToolbar from '@presentation/components/memory/MemoryToolbar'
import NoteDocumentView from '@presentation/components/memory/NoteDocumentView'

interface MemoryDashboardProps {
  memory: StudentMemory
  buildKnowledgeGraphUseCase: BuildKnowledgeGraphUseCase
  buildContentTreeUseCase: BuildContentTreeUseCase
  usageBalance?: ReactNode
  onLogout: () => void
}

export default function MemoryDashboard({
  memory,
  buildKnowledgeGraphUseCase,
  buildContentTreeUseCase,
  usageBalance,
  onLogout,
}: MemoryDashboardProps) {
  const [selectedFolderPath, setSelectedFolderPath] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [openedNoteId, setOpenedNoteId] = useState<number | null>(null)

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const contentTree = useMemo(
    () => buildContentTreeUseCase.execute(memory.notes),
    [buildContentTreeUseCase, memory.notes],
  )

  const scopedNotes = useMemo(() => {
    if (!selectedFolderPath) return memory.notes
    const prefix = `${selectedFolderPath}/`
    return memory.notes.filter((note) => note.rutaVault.startsWith(prefix))
  }, [memory.notes, selectedFolderPath])

  const filteredNotes = useMemo(() => {
    if (!normalizedQuery) return scopedNotes
    return scopedNotes.filter((note) => {
      const haystack = [note.title, note.content, note.materia, note.rutaVault, ...note.conceptos]
        .join(' ')
        .toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [normalizedQuery, scopedNotes])

  const graphData = useMemo(
    () => buildKnowledgeGraphUseCase.execute(scopedNotes),
    [buildKnowledgeGraphUseCase, scopedNotes],
  )

  const highlightedNoteIds = useMemo(() => {
    if (!normalizedQuery) return null
    return new Set(filteredNotes.map((note) => note.id))
  }, [filteredNotes, normalizedQuery])

  const openedNote = useMemo(
    () => memory.notes.find((note) => note.id === openedNoteId) ?? null,
    [memory.notes, openedNoteId],
  )

  const breadcrumbSegments = useMemo(() => {
    if (!selectedFolderPath) return []
    const parts = selectedFolderPath.split('/')
    return parts.map((part, index) => ({
      label: part.replace(/-/g, ' '),
      path: parts.slice(0, index + 1).join('/'),
    }))
  }, [selectedFolderPath])

  function handleSelectFolder(path: string | null) {
    setSelectedFolderPath(path)
    setOpenedNoteId(null)
  }

  function handleSelectFile(noteId: number, folderPath: string | null) {
    setSelectedFolderPath(folderPath)
    setOpenedNoteId(noteId)
  }

  function handleSelectMateriaFromGraph(materia: string) {
    const sample = memory.notes.find((note) => note.materia === materia)
    if (!sample) return
    const idx = sample.rutaVault.lastIndexOf('/')
    if (idx > 0) {
      const folder = sample.rutaVault.slice(0, idx)
      setSelectedFolderPath((prev) => (prev === folder ? null : folder))
    }
  }

  function handleSelectConcept(concept: string) {
    const normalized = concept.trim().toLowerCase()
    const match = memory.notes.find((note) => note.title.toLowerCase() === normalized)
    if (match) {
      const idx = match.rutaVault.lastIndexOf('/')
      setSelectedFolderPath(idx > 0 ? match.rutaVault.slice(0, idx) : null)
      setOpenedNoteId(match.id)
      return
    }
    setOpenedNoteId(null)
    setSearchQuery(concept)
  }

  return (
    <section className="section memories-dashboard" id="mis-memorias">
      <div className="shell memory-dashboard-shell">
        <MemoryToolbar
          email={memory.profile.email}
          searchQuery={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value)
            if (value.trim()) setOpenedNoteId(null)
          }}
          onLogout={onLogout}
        />

        {usageBalance}

        <div className="memory-workspace">
          <ContentExplorer
            tree={contentTree}
            totalNotes={memory.notes.length}
            selectedFolderPath={selectedFolderPath}
            openedNoteId={openedNoteId}
            onSelectFolder={handleSelectFolder}
            onSelectFile={handleSelectFile}
          />

          <div className="memory-main-pane">
            {breadcrumbSegments.length > 0 && !openedNote && (
              <nav className="content-breadcrumb" aria-label="Ubicación actual">
                <button type="button" onClick={() => handleSelectFolder(null)}>
                  Contenido
                </button>
                {breadcrumbSegments.map((segment) => (
                  <span key={segment.path} className="content-breadcrumb-item">
                    <span className="content-breadcrumb-sep" aria-hidden="true">/</span>
                    <button type="button" onClick={() => handleSelectFolder(segment.path)}>
                      {segment.label}
                    </button>
                  </span>
                ))}
              </nav>
            )}

            {openedNote ? (
              <NoteDocumentView
                note={openedNote}
                onBackToGraph={() => setOpenedNoteId(null)}
                onSelectConcept={handleSelectConcept}
              />
            ) : (
              <KnowledgeGraph
                graph={graphData}
                highlightedNoteIds={highlightedNoteIds}
                onSelectNote={(id) => setOpenedNoteId(id)}
                onSelectMateria={handleSelectMateriaFromGraph}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
