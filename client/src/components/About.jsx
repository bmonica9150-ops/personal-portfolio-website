import profile from "../data/profile";

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container narrow">
        <h2 className="section-title">About me</h2>
        {profile.about.map((p, i) => (
          <p key={i} className="lead">{p}</p>
        ))}
      </div>
    </section>
  );
}
