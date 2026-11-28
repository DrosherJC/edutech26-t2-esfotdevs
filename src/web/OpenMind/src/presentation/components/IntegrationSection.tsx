import type { IntegrationGuide, ProjectInfo } from '../../domain/project'
import GlowCard from './GlowCard'

interface IntegrationSectionProps {
  guides: readonly IntegrationGuide[]
  providers: ProjectInfo['providers']
}

export default function IntegrationSection({ guides, providers }: IntegrationSectionProps) {
  return (
    <section className="section section-tinted" id="integraciones">
      <div className="shell">
        <div className="section-heading">
          <h2>Guía de integración <span>para tu forma de estudiar.</span></h2>
          <p>Conecta tus herramientas y materiales para que cada sesión parta de lo que ya sabes.</p>
        </div>
        <p className="integration-notice">
          El proyecto está en construcción. Las URL del servidor MCP, el chat y el formulario dependen de tu despliegue; aún no hay una demo pública indicada.
        </p>
        <div className="guide-grid">
          {guides.map((guide) => (
            <GlowCard key={guide.title}>
              <article className="guide">
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
                <ol className="guide-steps">
                  {guide.steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
              </article>
            </GlowCard>
          ))}
        </div>
        <GlowCard className="provider-card">
          <div className="provider-line">
            <div>
              <h3>Rotación del chat propio</h3>
              <p>Cuando se agota una cuota, el chat propio rota entre proveedores en este orden:</p>
            </div>
            <ol className="providers">
              {providers.map((provider) => <li key={provider}>{provider}</li>)}
            </ol>
          </div>
        </GlowCard>
      </div>
    </section>
  )
}
