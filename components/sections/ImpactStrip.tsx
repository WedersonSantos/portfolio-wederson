const impactMetrics = [
  {
    value: "3d → 3h",
    label: "REDUÇÃO NO PIPELINE FARMGEO",
    caption: "Processamento em lote de dados geoespaciais",
  },
  {
    value: "4+ ANOS",
    label: "ATUAÇÃO EM DESENVOLVIMENTO",
    caption: "Back-end, APIs, automação e sistemas web",
  },
  {
    value: "5 CASES",
    label: "PROJETOS DOCUMENTADOS",
    caption: "Entregas profissionais e demos técnicas",
  },
  {
    value: "3 EMPRESAS",
    label: "EXPERIÊNCIA EM PRODUÇÃO",
    caption: "ERP, dados geoespaciais e plataformas web",
  },
] as const;

export function ImpactStrip() {
  return (
    <section className="impact-strip" aria-label="Indicadores de experiência e entregas">
      <div className="container">
        <dl className="impact-grid">
          {impactMetrics.map((metric) => (
            <div key={metric.label} className="impact-item">
              <dt className="impact-label">{metric.label}</dt>
              <dd className="impact-value">{metric.value}</dd>
              <dd className="impact-caption">{metric.caption}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
