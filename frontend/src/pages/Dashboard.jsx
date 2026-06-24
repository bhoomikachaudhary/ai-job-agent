import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, CheckCircle, Clock, TrendingUp, ArrowRight, Zap } from "lucide-react";
import { api } from "../utils/api";

const statusColor = { applied: "blue", interview: "green", rejected: "red", offer: "green", pending: "yellow", reviewing: "yellow" };

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, byStatus: {}, avgMatchScore: 0 });
  const [apps, setApps] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    api.getStats().then(setStats).catch(() => {});
    api.getApplications().then(d => setApps(d.slice(0, 5))).catch(() => {});
    api.getProfile().then(setProfile).catch(() => {});
  }, []);

  const statCards = [
    { label: "Total Applied", value: stats.total, icon: Briefcase, color: "var(--accent)" },
    { label: "Interviews", value: stats.byStatus?.interview || 0, icon: CheckCircle, color: "var(--green)" },
    { label: "Pending", value: stats.byStatus?.pending || 0, icon: Clock, color: "var(--yellow)" },
    { label: "Avg Match Score", value: `${stats.avgMatchScore}%`, icon: TrendingUp, color: "var(--accent2)" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700 }}>
          {profile ? `Welcome back, ${profile.name.split(" ")[0]} 👋` : "Dashboard"}
        </h1>
        <p style={{ color: "var(--muted2)", marginTop: 4, fontSize: 14 }}>
          Your AI job hunt at a glance
        </p>
      </div>

      {!profile && (
        <div style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(34,211,238,0.1))",
          border: "1px solid var(--accent)", borderRadius: 12, padding: "16px 20px",
          marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Zap size={18} color="var(--accent)" />
            <span style={{ fontSize: 14, fontWeight: 500 }}>Set up your profile so AI can match and apply for you</span>
          </div>
          <Link to="/profile" className="btn btn-primary btn-sm">Set up profile <ArrowRight size={14} /></Link>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 28, fontFamily: "var(--font-display)", fontWeight: 700 }}>{value}</div>
              </div>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={18} color={color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15 }}>Recent Applications</h3>
            <Link to="/applications" style={{ fontSize: 13, color: "var(--accent)", display: "flex", alignItems: "center", gap: 4 }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {apps.length === 0 ? (
            <div style={{ textAlign: "center", padding: "24px 0", color: "var(--muted)" }}>
              <Briefcase size={32} style={{ marginBottom: 8, opacity: 0.4 }} />
              <p style={{ fontSize: 14 }}>No applications yet</p>
              <Link to="/jobs" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Find Jobs</Link>
            </div>
          ) : apps.map(app => (
            <div key={app._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{app.jobTitle}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{app.company} · {app.location}</div>
              </div>
              <span className={`badge badge-${statusColor[app.status] || "gray"}`}>{app.status}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15, marginBottom: 16 }}>Quick Actions</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { to: "/jobs", label: "🔍 Find matching jobs", desc: "Search and score LinkedIn jobs" },
              { to: "/profile", label: "👤 Update profile", desc: "Keep your skills current" },
              { to: "/applications", label: "📊 Track applications", desc: "See your pipeline status" },
            ].map(({ to, label, desc }) => (
              <Link key={to} to={to} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 14px", background: "var(--surface2)", borderRadius: 8,
                border: "1px solid var(--border)", transition: "all 0.15s"
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{desc}</div>
                </div>
                <ArrowRight size={16} color="var(--muted)" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
