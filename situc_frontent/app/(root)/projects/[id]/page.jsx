"use client";

import { useParams } from "next/navigation";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { projectsData = [] } = useWebsiteContent();
  const project = projectsData.find((item) => String(item.id) === String(id));

  if (!project) {
    return (
      <main className="project-detail project-detail--missing">
        <p>Project not found.</p>
      </main>
    );
  }

  return (
    <main className="project-detail">
      <header className="project-detail-heading">
        <div>
          <p>
            {project.category} · {project.status}
          </p>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
        </div>

        <dl>
          <div>
            <dt>Project period</dt>
            <dd>{project.timeframe}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{project.location}</dd>
          </div>
        </dl>
      </header>

      <section className="project-detail-visual">
        {project.photo ? (
          <img src={project.photo} alt={project.photoAlt || project.title} />
        ) : (
          <div className="project-detail-placeholder" aria-hidden="true">
            <span>{project.code}</span>
          </div>
        )}
      </section>

      <div className="project-detail-content">
        <section>
          <p>Project Direction</p>
          <h2>Objectives</h2>
          <ol>
            {project.objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ol>
        </section>

        <section>
          <p>Implementation</p>
          <h2>Key Activities</h2>
          <ul>
            {project.activities.map((activity) => (
              <li key={activity}>{activity}</li>
            ))}
          </ul>
        </section>

        <aside>
          <p>Expected Outcome</p>
          <strong>{project.outcome}</strong>
        </aside>
      </div>
    </main>
  );
}
