import { useState, useEffect } from "react";
import { Save, Plus, Trash2, CheckCircle } from "lucide-react";
import { api } from "../utils/api";

const defaultProfile = {
  name: "Bhoomika",
  email: "",
  phone: "",
  skills: ["Java", "Spring Boot", "Hibernate", "REST API", "Docker", "Azure", "Python", "Django", "Flask", "NLP", "Machine Learning"],
  experience: "Fresher (2026 batch)",
  education: "B.Tech Computer Science, 2026",
  preferredLocations: ["Noida", "Greater Noida", "Gurgaon"],
  jobPreferences: "Java/Python developer roles, open to full stack. Prefer companies with good learning culture. Open to startups and MNCs.",
  projects: [
    { name: "E-Commerce Platform", description: "Spring Boot + Azure deployed e-commerce backend with REST APIs and Hibernate ORM", techStack: ["Java", "Spring Boot", "Azure", "Hibernate"], url: "" },
    { name: "NLP Language Translator", description: "Python-based language translator using NLP techniques with Flask API", techStack: ["Python", "NLP", "Flask"], url: "" },
    { name: "Blockchain Voting System", description: "Decentralized voting system built on blockchain for tamper-proof elections", techStack: ["Blockchain", "Python"], url: "" },
  ],
};

export default function Profile() {
  const [form, setForm] = useState(defaultProfile);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [newLocation, setNewLocation] = useState("");

  useEffect(() => {
    api.getProfile().then(p => { if (p) setForm(p); }).catch(() => {});
  }, []);

  const save = async () => {
    setLoading(true);
    try {
      await api.saveProfile(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      alert("Save failed: " + e.message);
    }
    setLoading(false);
  };

  const addSkill = () => {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm(f => ({ ...f, skills: [...f.skills, newSkill.trim()] }));
      setNewSkill("");
    }
  };

  const removeSkill = (skill) => setForm(f => ({ ...f, skills: f.skills.filter(s => s !== skill) }));

  const addLocation = () => {
    if (newLocation.trim() && !form.preferredLocations.includes(newLocation.trim())) {
      setForm(f => ({ ...f, preferredLocations: [...f.preferredLocations, newLocation.trim()] }));
      setNewLocation("");
    }
  };

  const updateProject = (i, field, val) => {
    const projects = [...form.projects];
    projects[i] = { ...projects[i], [field]: val };
    setForm(f => ({ ...f, projects }));
  };

  const addProject = () => setForm(f => ({ ...f, projects: [...f.projects, { name: "", description: "", techStack: [], url: "" }] }));
  const removeProject = (i) => setForm(f => ({ ...f, projects: f.projects.filter((_, idx) => idx !== i) }));

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700 }}>My Profile</h1>
          <p style={{ color: "var(--muted2)", marginTop: 4, fontSize: 14 }}>AI uses this to score jobs and write cover letters</p>
        </div>
        <button className="btn btn-primary" onClick={save} disabled={loading}>
          {saved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> {loading ? "Saving..." : "Save Profile"}</>}
        </button>
      </div>

      {/* Basic Info */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 16 }}>Basic Info</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div className="form-group">
            <label>Full Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@email.com" />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 XXXXX XXXXX" />
          </div>
          <div className="form-group">
            <label>Experience Level</label>
            <input value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} placeholder="e.g. Fresher (2026 batch)" />
          </div>
          <div className="form-group" style={{ gridColumn: "1 / -1" }}>
            <label>Education</label>
            <input value={form.education} onChange={e => setForm(f => ({ ...f, education: e.target.value }))} placeholder="Degree, College, Year" />
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 16 }}>Skills</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {form.skills.map(skill => (
            <span key={skill} style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "5px 10px", background: "var(--accent-glow)", border: "1px solid var(--accent)",
              borderRadius: 20, fontSize: 13, color: "var(--accent)"
            }}>
              {skill}
              <Trash2 size={11} style={{ cursor: "pointer", opacity: 0.7 }} onClick={() => removeSkill(skill)} />
            </span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={newSkill} onChange={e => setNewSkill(e.target.value)} placeholder="Add skill..."
            onKeyDown={e => e.key === "Enter" && addSkill()} style={{ maxWidth: 200 }} />
          <button className="btn btn-ghost btn-sm" onClick={addSkill}><Plus size={14} /> Add</button>
        </div>
      </div>

      {/* Preferred Locations */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 16 }}>Preferred Locations</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {form.preferredLocations.map(loc => (
            <span key={loc} style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "5px 10px", background: "var(--surface2)", border: "1px solid var(--border)",
              borderRadius: 20, fontSize: 13, color: "var(--muted2)"
            }}>
              📍 {loc}
              <Trash2 size={11} style={{ cursor: "pointer", opacity: 0.7 }}
                onClick={() => setForm(f => ({ ...f, preferredLocations: f.preferredLocations.filter(l => l !== loc) }))} />
            </span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={newLocation} onChange={e => setNewLocation(e.target.value)} placeholder="Add city..."
            onKeyDown={e => e.key === "Enter" && addLocation()} style={{ maxWidth: 200 }} />
          <button className="btn btn-ghost btn-sm" onClick={addLocation}><Plus size={14} /> Add</button>
        </div>
      </div>

      {/* Job Preferences */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 16 }}>Job Preferences</h3>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>What kind of jobs are you looking for?</label>
          <textarea value={form.jobPreferences} rows={3}
            onChange={e => setForm(f => ({ ...f, jobPreferences: e.target.value }))}
            placeholder="e.g. Java/Python developer roles, open to full stack, prefer startups..." />
        </div>
      </div>

      {/* Projects */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>Projects</h3>
          <button className="btn btn-ghost btn-sm" onClick={addProject}><Plus size={14} /> Add Project</button>
        </div>
        {form.projects.map((proj, i) => (
          <div key={i} style={{ padding: 16, background: "var(--surface2)", borderRadius: 10, marginBottom: 12, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: "var(--muted)", fontWeight: 500 }}>Project {i + 1}</span>
              <button className="btn btn-danger btn-sm" onClick={() => removeProject(i)}><Trash2 size={13} /></button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Project Name</label>
                <input value={proj.name} onChange={e => updateProject(i, "name", e.target.value)} placeholder="e.g. E-Commerce Platform" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>GitHub / Live URL</label>
                <input value={proj.url} onChange={e => updateProject(i, "url", e.target.value)} placeholder="https://github.com/..." />
              </div>
              <div className="form-group" style={{ gridColumn: "1 / -1", marginBottom: 0 }}>
                <label>Description</label>
                <textarea value={proj.description} rows={2}
                  onChange={e => updateProject(i, "description", e.target.value)}
                  placeholder="What does this project do?" />
              </div>
              <div className="form-group" style={{ gridColumn: "1 / -1", marginBottom: 0 }}>
                <label>Tech Stack (comma separated)</label>
                <input
                  value={Array.isArray(proj.techStack) ? proj.techStack.join(", ") : proj.techStack}
                  onChange={e => updateProject(i, "techStack", e.target.value.split(",").map(t => t.trim()).filter(Boolean))}
                  placeholder="Java, Spring Boot, Docker..." />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
