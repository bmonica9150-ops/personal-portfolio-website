import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProjects, errorText } from "../api";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getProjects()
      .then((data) => {
        if (cancelled) return;
        setProjects(data);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(errorText(err));
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="projects" className="section">
      <div className="container">
        <h2 className="section-title">Projects</h2>

        {status === "loading" && <p className="muted">Loading projects…</p>}
        {status === "error" && <p className="notice error">{error}</p>}
        {status === "ready" && projects.length === 0 && (
          <p className="muted">No projects yet. Check back soon.</p>
        )}

        <div className="project-grid">
          {projects.map((p) => (
            <article key={p._id} className="card project">
              {p.featured && <span className="badge">Featured</span>}
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <ul className="chips small">
                {p.techStack.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className="project-links">
                <Link to={`/projects/${p._id}`}>Details →</Link>
                {p.githubUrl && (
                  <a href={p.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
                )}
                {p.liveUrl && (
                  <a href={p.liveUrl} target="_blank" rel="noreferrer">Live ↗</a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
