import profile from "../data/profile";

export default function Skills() {
  return (
    <section id="skills" className="section alt">
      <div className="container">
        <h2 className="section-title">Skills</h2>
        <div className="skill-grid">
          {profile.skillGroups.map((group) => (
            <div key={group.title} className="card">
              <h3>{group.title}</h3>
              <ul className="chips">
                {group.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
