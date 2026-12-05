import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getMessages,
  deleteMessage,
  errorText,
  isUnauthorized,
} from "../api";

const blank = { title: "", description: "", techStack: "", githubUrl: "", liveUrl: "", featured: false };

function ProjectsPanel({ onAuthError }) {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [note, setNote] = useState({ type: "", text: "" });
  const [version, setVersion] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getProjects()
      .then((data) => {
        if (!cancelled) setProjects(data);
      })
      .catch((err) => {
        if (!cancelled) setNote({ type: "error", text: errorText(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  const fail = (err) => {
    if (isUnauthorized(err)) return onAuthError();
    setNote({ type: "error", text: errorText(err) });
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const reset = () => {
    setForm(blank);
    setEditingId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      techStack: form.techStack.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingId) await updateProject(editingId, payload);
      else await createProject(payload);
      setNote({ type: "ok", text: editingId ? "Project updated." : "Project added." });
      reset();
      setVersion((v) => v + 1);
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      title: p.title,
      description: p.description,
      techStack: p.techStack.join(", "),
      githubUrl: p.githubUrl || "",
      liveUrl: p.liveUrl || "",
      featured: p.featured,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try {
      await deleteProject(p._id);
      setNote({ type: "ok", text: "Project deleted." });
      if (editingId === p._id) reset();
      setVersion((v) => v + 1);
    } catch (err) {
      fail(err);
    }
  };

  return (
    <>
      <form className="form card" onSubmit={onSubmit}>
        <h3>{editingId ? "Edit project" : "Add a project"}</h3>
        <label>
          Title
          <input name="title" value={form.title} onChange={onChange} required />
        </label>
        <label>
          Description
          <textarea name="description" rows="3" value={form.description} onChange={onChange} required />
        </label>
        <label>
          Tech stack (comma separated)
          <input name="techStack" value={form.techStack} onChange={onChange} placeholder="React, Node.js, MongoDB" />
        </label>
        <div className="two-col">
          <label>
            GitHub URL
            <input type="url" name="githubUrl" value={form.githubUrl} onChange={onChange} />
          </label>
          <label>
            Live URL
            <input type="url" name="liveUrl" value={form.liveUrl} onChange={onChange} />
          </label>
        </div>
        <label className="check">
          <input type="checkbox" name="featured" checked={form.featured} onChange={onChange} />
          Featured project
        </label>
        <div className="row-actions">
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : editingId ? "Save changes" : "Add project"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
          )}
        </div>
        {note.text && <p className={`notice ${note.type}`}>{note.text}</p>}
      </form>

      <ul className="admin-list">
        {projects.map((p) => (
          <li key={p._id} className="card admin-row">
            <div>
              <strong>{p.title}</strong>
              {p.featured && <span className="badge inline">Featured</span>}
              <p className="muted">{p.techStack.join(" · ")}</p>
            </div>
            <div className="row-actions">
              <button className="btn btn-sm btn-ghost" onClick={() => startEdit(p)}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={() => onDelete(p)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function MessagesPanel({ onAuthError }) {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getMessages()
      .then((data) => {
        if (!cancelled) setMessages(data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (isUnauthorized(err)) onAuthError();
        else setError(errorText(err));
      });
    return () => {
      cancelled = true;
    };
  }, [version, onAuthError]);

  const onDelete = async (m) => {
    if (!window.confirm(`Delete message from ${m.name}?`)) return;
    try {
      await deleteMessage(m._id);
      setVersion((v) => v + 1);
    } catch (err) {
      if (isUnauthorized(err)) onAuthError();
      else setError(errorText(err));
    }
  };

  if (error) return <p className="notice error">{error}</p>;
  if (!messages) return <p className="muted">Loading messages…</p>;
  if (messages.length === 0) return <p className="muted">No messages yet.</p>;

  return (
    <ul className="admin-list">
      {messages.map((m) => (
        <li key={m._id} className="card message">
          <div className="message-head">
            <div>
              <strong>{m.name}</strong>{" "}
              <a href={`mailto:${m.email}`}>{m.email}</a>
              <p className="muted small">{new Date(m.createdAt).toLocaleString()}</p>
            </div>
            <button className="btn btn-sm btn-danger" onClick={() => onDelete(m)}>Delete</button>
          </div>
          <p className="message-body">{m.message}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Admin() {
  const { isAuthed, logout } = useAuth();
  const [tab, setTab] = useState("projects");

  if (!isAuthed) return <Navigate to="/admin/login" replace />;

  return (
    <section className="section">
      <div className="container narrow">
        <div className="admin-head">
          <h1 className="section-title">Admin dashboard</h1>
          <div className="row-actions">
            <Link to="/" className="btn btn-sm btn-ghost">View site</Link>
            <button className="btn btn-sm btn-ghost" onClick={logout}>Log out</button>
          </div>
        </div>

        <div className="admin-tabs" role="tablist">
          <button role="tab" aria-selected={tab === "projects"} onClick={() => setTab("projects")}>
            Projects
          </button>
          <button role="tab" aria-selected={tab === "messages"} onClick={() => setTab("messages")}>
            Messages
          </button>
        </div>

        {tab === "projects" ? (
          <ProjectsPanel onAuthError={logout} />
        ) : (
          <MessagesPanel onAuthError={logout} />
        )}
      </div>
    </section>
  );
}
