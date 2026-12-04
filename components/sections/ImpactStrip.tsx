const impactMetrics = [
  {
    value: "-97,5%",
    label: "TEMPO DE PROCESSAMENTO GIS",
    caption: "FarmGeo: de até 5 dias para ~3 horas com Python + multiprocessamento",
  },
  {
    value: "-50%",
    label: "TEMPO MÉDIO DE ATENDIMENTO",
    caption: "Apollo: de 16 para 8 min com base de conhecimento + IA Generativa",
  },
  {
    value: "-95%",
    label: "CONTEXTO EM AGENTES DE IA",
    caption: "Maestri: carga fixa reduzida de ~76 KB para ~3,7 KB por tarefa",
  },
  {
    value: "4+ ANOS",
    label: "EXPERIÊNCIA EM BACK-END E DADOS",
    caption: "Python, PHP, SQL, APIs REST, automação e sistemas web",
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
