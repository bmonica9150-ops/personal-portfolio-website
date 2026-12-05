import profile from "../data/profile";

export default function Hero() {
  const { links } = profile;
  return (
    <section id="top" className="hero">
      <div className="container hero-inner">
        <p className="eyebrow">Hello, I'm</p>
        <h1>{profile.name}</h1>
        <h2 className="hero-role">{profile.role}</h2>
        <p className="hero-tagline">{profile.tagline}</p>
        <div className="hero-actions">
          <a href="#projects" className="btn btn-primary">View my work</a>
          <a href="#contact" className="btn btn-ghost">Get in touch</a>
          {links.resume && (
            <a href={links.resume} className="btn btn-ghost" download>Resume</a>
          )}
        </div>
        <p className="hero-location">📍 {profile.location}</p>
      </div>
    </section>
  );
}
