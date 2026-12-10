import React from "react";

export const ProjectCard = ({ project }) => {
  return (
    <article className="project-card">
      <div className="project-visual">
        {project.photo ? (
          <img src={project.photo} alt={project.photoAlt || project.title} />
        ) : (
          <div className="project-placeholder" aria-hidden="true">
            <span>{project.code}</span>
            <small>Project</small>
          </div>
        )}
        <span className="project-status">{project.status}</span>
      </div>

      <div className="project-card-content">
        <p>{project.category}</p>
        <h2>{project.title}</h2>
        <p>{project.summary}</p>

        <dl>
          <div>
            <dt>Period</dt>
            <dd>{project.timeframe}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{project.location}</dd>
          </div>
        </dl>

        <a href={`/projects/${project.id}`} aria-label={`View ${project.title}`}>
          <span>View Project</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
};
