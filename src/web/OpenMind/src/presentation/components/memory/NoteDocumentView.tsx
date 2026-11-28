import type { MemoryNote } from '@domain/entities/MemoryNote'
import GlowCard from '@presentation/components/GlowCard'

interface NoteDocumentViewProps {
  note: MemoryNote
  onBackToGraph: () => void
  onSelectConcept: (concept: string) => void
}

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('es-EC', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export default function NoteDocumentView({
  note,
  onBackToGraph,
  onSelectConcept,
}: NoteDocumentViewProps) {
  return (
    <GlowCard className="note-doc-card" bodyClassName="note-doc-body">
      <div className="note-doc-topbar">
        <button type="button" className="text-link note-doc-back" onClick={onBackToGraph}>
          ← Volver al grafo
        </button>
        <code className="note-doc-path">{note.rutaVault}</code>
      </div>

      <article className="note-doc-article">
        <div className="memory-note-meta">
          <span className="memory-note-subject">{note.materia}</span>
          <span className={`memory-tag memory-tag-type-${note.tipo}`}>{note.tipo}</span>
          <span className="memory-tag memory-tag-source">{note.fuente}</span>
          <span className="memory-note-date">{formatDate(note.creadoEn)}</span>
        </div>

        <h2 className="note-doc-title">{note.title}</h2>
        <p className="note-doc-content">{note.content}</p>

        {note.conceptos.length > 0 && (
          <div className="note-doc-section">
            <h3>Conceptos relacionados</h3>
            <div className="memory-detail-concepts">
              {note.conceptos.map((concept) => (
                <button
                  key={concept}
                  type="button"
                  className="memory-concept-btn"
                  onClick={() => onSelectConcept(concept)}
                >
                  [[{concept}]]
                </button>
              ))}
            </div>
          </div>
        )}
      </article>
    </GlowCard>
  )
}
