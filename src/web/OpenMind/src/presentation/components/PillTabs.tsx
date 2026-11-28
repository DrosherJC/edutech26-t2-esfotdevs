import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

interface Tab<Id extends string> {
  id: Id
  label: string
}

interface PillTabsProps<Id extends string> {
  tabs: readonly Tab<Id>[]
  mobileActions?: readonly Tab<Id>[]
  activeTab: Id
  onSelect: (id: Id) => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void
}

export default function PillTabs<Id extends string>({
  tabs,
  mobileActions = [],
  activeTab,
  onSelect,
  onKeyDown,
}: PillTabsProps<Id>) {
  const [open, setOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 901px)')
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false) }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus()

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setOpen(false)
    }

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }

    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function choose(id: Id) {
    if (id !== activeTab) onSelect(id)
    if (open) {
      setOpen(false)
      toggleRef.current?.focus()
    }
  }

  return (
    <nav
      ref={navRef}
      className="pill-nav"
      aria-label="Secciones de OpenMind"
      onBlur={(event) => {
        if (open && event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={toggleRef}
        className="pill-nav-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="section-tabs"
        aria-label={open ? 'Cerrar menú de secciones' : 'Abrir menú de secciones'}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true" />
      </button>
      <div ref={listRef} id="section-tabs" className="pill-nav-list" data-open={open} role="tablist" aria-label="Secciones de OpenMind">
        {tabs.map((tab, index) => (
          <button
            type="button"
            role="tab"
            key={tab.id}
            id={`tab-${tab.id}`}
            aria-controls={`panel-${tab.id}`}
            aria-selected={activeTab === tab.id}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => choose(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <span className="pill-nav-label">{tab.label}</span>
          </button>
        ))}
        {mobileActions.length > 0 && (
          <div className="pill-nav-mobile-actions">
            {mobileActions.map((action) => (
              <button
                type="button"
                key={action.id}
                aria-current={activeTab === action.id ? 'page' : undefined}
                onClick={() => choose(action.id)}
              >
                <span className="pill-nav-label">{action.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
