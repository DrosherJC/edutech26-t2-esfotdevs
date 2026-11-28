import { useEffect, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { ChatGptGuideStep, IntegrationGuide, ProjectInfo } from '../domain/project'
import ChatGptSection from './components/ChatGptSection'
import IntegrationSection from './components/IntegrationSection'
import OrbitalSphere from './components/OrbitalSphere'

interface HomePageProps {
  project: ProjectInfo
  guides: readonly IntegrationGuide[]
  chatGptSteps: readonly ChatGptGuideStep[]
}

const tabs = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'como-funciona', label: 'Qué hacemos' },
  { id: 'integraciones', label: 'Guía de integración' },
  { id: 'chatgpt', label: 'Aplastar ChatGPT' },
  { id: 'limitaciones', label: 'Limitaciones' },
] as const

type TabId = (typeof tabs)[number]['id']

function tabFromHash(): TabId {
  const hash = window.location.hash.slice(1)
  return tabs.find((tab) => tab.id === hash)?.id ?? 'inicio'
}

export default function HomePage({ project, guides, chatGptSteps }: HomePageProps) {
  const [activeTab, setActiveTab] = useState<TabId>(tabFromHash)

  useEffect(() => {
    const syncTab = () => {
      if (tabs.some((tab) => `#${tab.id}` === window.location.hash) || !window.location.hash) {
        setActiveTab(tabFromHash())
      }
    }
    window.addEventListener('popstate', syncTab)
    window.addEventListener('hashchange', syncTab)
    return () => {
      window.removeEventListener('popstate', syncTab)
      window.removeEventListener('hashchange', syncTab)
    }
  }, [])

  function selectTab(id: TabId) {
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(null, '', `#${id}`)
    }
    setActiveTab(id)
    window.scrollTo({ top: 0 })
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number
    switch (event.key) {
      case 'ArrowRight': nextIndex = (index + 1) % tabs.length; break
      case 'ArrowLeft': nextIndex = (index - 1 + tabs.length) % tabs.length; break
      case 'Home': nextIndex = 0; break
      case 'End': nextIndex = tabs.length - 1; break
      default: return
    }
    event.preventDefault()
    selectTab(tabs[nextIndex].id)
    document.getElementById(`tab-${tabs[nextIndex].id}`)?.focus()
  }

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#inicio" aria-label="Memoria Abierta, inicio" onClick={(event) => { event.preventDefault(); selectTab('inicio') }}>
            <span className="brand-mark" aria-hidden="true"><span /></span>
            <span>memoria<span className="brand-light">abierta</span><span className="brand-dot">.</span></span>
          </a>
          <nav className="site-tabs" aria-label="Secciones de Memoria Abierta">
            <div role="tablist" aria-label="Secciones de Memoria Abierta">
              {tabs.map((tab, index) => (
                <button
                  type="button"
                  role="tab"
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  aria-controls={`panel-${tab.id}`}
                  aria-selected={activeTab === tab.id}
                  tabIndex={activeTab === tab.id ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </header>

      <main id="contenido">
        <div role="tabpanel" id="panel-inicio" aria-labelledby="tab-inicio" tabIndex={0} hidden={activeTab !== 'inicio'}>
        <section className="hero" id="inicio">
          <div className="shell hero-inner">
            <div className="hero-copy">
              <p className="hero-intro"><span /> UN ESPACIO PARA APRENDER</p>
              <h1>Tu conocimiento <em>te acompaña.</em></h1>
              <p className="hero-description">{project.description}</p>
              <div className="hero-actions">
                <button type="button" className="button button-primary" onClick={() => selectTab('como-funciona')}>Descubre cómo funciona <span aria-hidden="true">↗</span></button>
                <button type="button" className="text-link" onClick={() => selectTab('integraciones')}>Explorar integraciones <span aria-hidden="true">→</span></button>
              </div>
              <p className="hero-principle">{project.principle}</p>
            </div>
            <div className="hero-orbit" aria-hidden="true">
              <OrbitalSphere
                text="TUS IDEAS JUNTAS  •  "
                rows={13}
                speed={0.0005}
                frontColor="#38bdf8"
                backOpacity={0.2}
              />
            </div>
          </div>
        </section>
        </div>

        <div role="tabpanel" id="panel-como-funciona" aria-labelledby="tab-como-funciona" tabIndex={0} hidden={activeTab !== 'como-funciona'}>
        <section className="section shell" id="como-funciona">
          <div className="section-heading">
            <h2>Una memoria, <span>muchas formas de aprender.</span></h2>
            <p>La memoria es tuya porque tus apuntes no quedan encerrados en el historial de una sola IA: puedes guardarlos, consultarlos y relacionarlos desde herramientas compatibles.</p>
          </div>
          <div className="tools-list">
            {project.tools.map((tool, index) => (
              <article className="tool-row" key={tool.name}>
                <span className="tool-number">0{index + 1}</span>
                <code>{tool.name}</code>
                <p>{tool.description}</p>
                <span className="tool-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
        </section>
        </div>

        <div role="tabpanel" id="panel-integraciones" aria-labelledby="tab-integraciones" tabIndex={0} hidden={activeTab !== 'integraciones'}>
        <IntegrationSection guides={guides} providers={project.providers} />
        </div>

        <div role="tabpanel" id="panel-chatgpt" aria-labelledby="tab-chatgpt" tabIndex={0} hidden={activeTab !== 'chatgpt'}>
        <ChatGptSection steps={chatGptSteps} />
        </div>

        <div role="tabpanel" id="panel-limitaciones" aria-labelledby="tab-limitaciones" tabIndex={0} hidden={activeTab !== 'limitaciones'}>
        <section className="section section-tinted" id="limitaciones">
          <div className="shell limitations">
            <div><h2>Lo que debes <span>tener en cuenta.</span></h2><p>Una memoria abierta también necesita límites claros.</p></div>
            <div className="limitations-list">
              {project.limitations.map((item) => (
                <article key={item.title}><h3>{item.title}</h3><p>{item.description}</p></article>
              ))}
            </div>
          </div>
        </section>
        </div>
      </main>
      <footer className="shell footer">
        <a className="brand" href="#inicio" onClick={(event) => { event.preventDefault(); selectTab('inicio') }}>memoria<span className="brand-light">abierta</span><span className="brand-dot">.</span></a>
        <p>{project.principle}</p>
        <a href="#inicio" onClick={(event) => { event.preventDefault(); selectTab('inicio') }}>Volver al inicio ↑</a>
      </footer>
    </>
  )
}
