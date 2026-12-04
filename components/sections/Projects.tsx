import Link from "next/link";
import { projects } from "@/data/projects";
import { ProjectVisual } from "@/components/projects/ProjectVisual";
import { Icon } from "@/components/ui/Icon";

export function Projects() {
  return (
    <section id="projetos" className="section projects-section">
      <div className="container">
        <div className="section-header">
          <h2>
            O trabalho,
            <br />
            <span>em contexto.</span>
          </h2>
          <p>
            O problema, minha contribuição, as verificações e o resultado. Conheça as entregas profissionais e os projetos em desenvolvimento; as demonstrações usam dados fictícios.
          </p>
        </div>

        <div className="project-showcase-list">
          {projects.map((project) => (
            <article key={project.slug} className="project-showcase-card" data-project={project.slug}>
              <Link className="project-showcase-link" href={`/projetos/${project.slug}`}>
                <ProjectVisual slug={project.slug} showcase />

                <div className="project-showcase-content">
                  <div className="project-showcase-meta">
                    <time className="project-showcase-period">{project.period}</time>
                    <span className="project-showcase-sep" aria-hidden="true">·</span>
                    <span className="project-showcase-category">{project.category}</span>
                  </div>

                  <h3 className="project-showcase-title">
                    <span>{project.name}</span>
                  </h3>

                  <p className="project-showcase-summary">{project.summary}</p>
                  {project.outcome && (
                    <p className="project-showcase-outcome">{project.outcome}</p>
                  )}

                  <ul className="project-showcase-stack" aria-label={`Tecnologias de ${project.name}`}>
                    {project.stack.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>

                <span className="project-showcase-cta" aria-hidden="true">
                  <Icon name="arrowUpRight" />
                </span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
