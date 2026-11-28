import type { ChatGptGuideStep, IntegrationGuide, ProjectInfo } from '../domain/project'
import IntegrationSection from './components/IntegrationSection'
import OrbitalSphere from './components/OrbitalSphere'

interface HomePageProps {
  project: ProjectInfo
  guides: readonly IntegrationGuide[]
  chatGptSteps: readonly ChatGptGuideStep[]
}

export default function HomePage({ project, guides, chatGptSteps }: HomePageProps) {
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#inicio" aria-label="Memoria Abierta, inicio">
            <span className="brand-mark" aria-hidden="true"><span /></span>
            <span>memoria<span className="brand-light">abierta</span><span className="brand-dot">.</span></span>
          </a>
          <nav aria-label="Navegación principal">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#integraciones">Integraciones</a>
            <a href="#limitaciones">Limitaciones</a>
          </nav>
          <a className="header-link" href="#chatgpt">Conectar ChatGPT <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main id="contenido">
        <section className="hero" id="inicio">
          <div className="shell hero-inner">
            <div className="hero-copy">
              <p className="hero-intro"><span /> UN ESPACIO PARA APRENDER</p>
              <h1>Tu conocimiento <em>te acompaña.</em></h1>
              <p className="hero-description">{project.description}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#como-funciona">Descubre cómo funciona <span aria-hidden="true">↗</span></a>
                <a className="text-link" href="#integraciones">Explorar integraciones <span aria-hidden="true">→</span></a>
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
          <div className="shell hero-bottom"><span>MEMORIA QUE CONECTA</span><span>DESLIZA PARA EXPLORAR ↓</span></div>
        </section>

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

        <IntegrationSection guides={guides} providers={project.providers} />

        <section className="section shell chatgpt-section" id="chatgpt">
          <div className="chatgpt-copy">
            <h2>Conecta tu memoria con <span>ChatGPT.</span></h2>
            <p>Si ya estudias con ChatGPT, puedes conectar un servidor MCP compatible y acceder a las herramientas de tu memoria.</p>
            <a className="text-link" href="#limitaciones">Antes de conectar, revisa las limitaciones <span aria-hidden="true">↓</span></a>
          </div>
          <ol className="steps">
            {chatGptSteps.map((step, index) => (
              <li key={step.title}>
                <span className="step-number">0{index + 1}</span>
                <div><h3>{step.title}</h3><p>{step.description}</p></div>
              </li>
            ))}
          </ol>
        </section>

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
      </main>
      <footer className="shell footer">
        <a className="brand" href="#inicio">memoria<span className="brand-light">abierta</span><span className="brand-dot">.</span></a>
        <p>{project.principle}</p>
        <a href="#inicio">Volver arriba ↑</a>
      </footer>
    </>
  )
}
