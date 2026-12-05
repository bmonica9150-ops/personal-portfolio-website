import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorText } from "../api";

export default function Login() {
  const { isAuthed, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isAuthed) return <Navigate to="/admin" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <section className="section">
      <div className="container narrow">
        <h1 className="section-title">Admin login</h1>
        <form className="form" onSubmit={onSubmit}>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={onChange} required autoComplete="username" />
          </label>
          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={onChange} required autoComplete="current-password" />
          </label>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          {error && <p className="notice error">{error}</p>}
        </form>
      </div>
    </section>
  );
}
