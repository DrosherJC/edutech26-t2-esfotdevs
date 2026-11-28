interface MemoryToolbarProps {
  email: string
  searchQuery: string
  onSearchChange: (value: string) => void
  onLogout: () => void
}

export default function MemoryToolbar({
  email,
  searchQuery,
  onSearchChange,
  onLogout,
}: MemoryToolbarProps) {
  return (
    <div className="memory-toolbar">
      <div className="memory-toolbar-row">
        <div className="memory-search-wrap">
          <input
            type="search"
            className="memories-input memory-search"
            placeholder="Buscar notas o conceptos..."
            aria-label="Buscar en tus memorias"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>

        <div className="memory-toolbar-actions">
          <span className="memory-email-subtle" title={email}>{email}</span>

          <button type="button" className="button button-secondary memory-logout" onClick={onLogout}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}
