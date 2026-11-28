import type { ChatGptGuideStep } from '../../domain/project'
import GlowCard from './GlowCard'

interface ChatGptSectionProps {
  steps: readonly ChatGptGuideStep[]
}

export default function ChatGptSection({ steps }: ChatGptSectionProps) {
  return (
    <section className="section chatgpt-feature" id="chatgpt">
      <div className="shell">
        <div className="chatgpt-statement">
          <div>
            <h2>Aplastar <span>ChatGPT.</span></h2>
            <p className="chatgpt-lead">No tus ideas. Los límites de una memoria encerrada en un solo chat.</p>
          </div>
          <GlowCard className="chatgpt-value">
            <p>Guarda lo aprendido en una memoria propia y consúltalo desde otras IA compatibles o en Obsidian, en lugar de depender de historiales aislados.</p>
            <p>El chat propio ofrece una alternativa gratuita que rota entre proveedores cuando se agota una cuota. Esa rotación no cambia los límites de ChatGPT.</p>
          </GlowCard>
        </div>

        <GlowCard className="chatgpt-conditions">
          <h3>Antes de conectar</h3>
          <p>ChatGPT requiere Plus o superior para conectores MCP, pero el plan por sí solo no garantiza acceso completo. Según OpenAI, el soporte completo de MCP está disponible en Business y Enterprise/Edu; Pro admite servidores personalizados con permisos de lectura. La disponibilidad también depende de los permisos del espacio de trabajo.</p>
          <p>El servidor MCP no lee automáticamente todo el historial: solo recibe lo que la IA envía a sus herramientas.</p>
          <a href="https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt" target="_blank" rel="noreferrer">Consultar requisitos de OpenAI <span aria-hidden="true">↗</span></a>
        </GlowCard>

        <div className="chatgpt-guide">
          <div className="chatgpt-copy">
            <h3>Conecta tu memoria con ChatGPT</h3>
            <p>Sigue estos pasos cuando tengas un servidor MCP desplegado y acceso a las herramientas necesarias en tu cuenta.</p>
          </div>
          <ol className="steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <GlowCard bodyClassName="step-row">
                  <span className="step-number" aria-hidden="true">0{index + 1}</span>
                  <div><h3>{step.title}</h3><p>{step.description}</p></div>
                </GlowCard>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
