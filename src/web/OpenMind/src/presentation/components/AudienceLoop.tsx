const audiences = ['estudiantes', 'docentes', 'personas curiosas']

export default function AudienceLoop() {
  return (
    <p className="hero-intro" aria-label="Para estudiantes, docentes y personas curiosas">
      <i className="hero-dot" aria-hidden="true" />
      <span aria-hidden="true">
        PARA{' '}
        <span className="audience-loop">
          {audiences.map((audience) => <span key={audience}>{audience}</span>)}
        </span>
      </span>
    </p>
  )
}
