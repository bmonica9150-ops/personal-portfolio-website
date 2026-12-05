import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProject, errorText } from "../api";

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getProject(id)
      .then((data) => {
        if (!cancelled) setProject(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.status === 404 ? "Project not found." : errorText(err));
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <section className="section">
      <div className="container narrow">
        <Link to="/#projects" className="back">← Back to projects</Link>

        {error && <p className="notice error">{error}</p>}
        {!error && !project && <p className="muted">Loading…</p>}

        {project && (
          <article>
            <h1 className="detail-title">{project.title}</h1>
            {project.featured && <span className="badge inline">Featured</span>}
            <p className="lead">{project.description}</p>
            <ul className="chips">
              {project.techStack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="hero-actions detail-actions">
              {project.githubUrl && (
                <a className="btn btn-primary" href={project.githubUrl} target="_blank" rel="noreferrer">
                  View on GitHub
                </a>
              )}
              {project.liveUrl && (
                <a className="btn btn-ghost" href={project.liveUrl} target="_blank" rel="noreferrer">
                  Live demo
                </a>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
