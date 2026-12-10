"use client";

import { ProjectCard } from "@/components/ProjectCard";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function ProjectsPage() {
  const { projectsData = [] } = useWebsiteContent();

  return (
    <main className="projects-page">
      <header className="projects-heading">
        <p>Our Work</p>
        <h1>Projects that strengthen workers and institutions</h1>
        <p>
          Practical initiatives supporting worker education, safe workplaces, equal representation
          and stronger trade union capacity.
        </p>
      </header>

      <section className="projects-grid" aria-label="SITUC Nepal projects">
        {projectsData.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </section>
    </main>
  );
}
