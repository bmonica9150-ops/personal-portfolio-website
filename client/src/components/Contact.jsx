import { useState } from "react";
import { sendMessage, errorText } from "../api";
import profile from "../data/profile";

const empty = { name: "", email: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [feedback, setFeedback] = useState("");
  const { links } = profile;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await sendMessage(form);
      setFeedback(res.message);
      setStatus("sent");
      setForm(empty);
    } catch (err) {
      setFeedback(errorText(err));
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="section alt">
      <div className="container narrow">
        <h2 className="section-title">Get in touch</h2>
        <p className="lead">
          Have an opportunity, a question or just want to say hi? Send me a message.
        </p>

        <form className="form" onSubmit={onSubmit}>
          <label>
            Name
            <input name="name" value={form.name} onChange={onChange} required maxLength={100} />
          </label>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={onChange} required />
          </label>
          <label>
            Message
            <textarea
              name="message"
              rows="5"
              value={form.message}
              onChange={onChange}
              required
              maxLength={2000}
            />
          </label>
          <button className="btn btn-primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
          {status === "sent" && <p className="notice ok">{feedback}</p>}
          {status === "error" && <p className="notice error">{feedback}</p>}
        </form>

        <div className="social">
          {links.email && <a href={`mailto:${links.email}`}>Email</a>}
          {links.github && <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>}
          {links.linkedin && <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
        </div>
      </div>
    </section>
  );
}
