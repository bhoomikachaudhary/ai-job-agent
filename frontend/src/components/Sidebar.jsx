import { NavLink } from "react-router-dom";
import { LayoutDashboard, Search, FileText, User, Briefcase } from "lucide-react";

const links = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/jobs", icon: Search, label: "Find Jobs" },
  { to: "/applications", icon: Briefcase, label: "Applications" },
  { to: "/profile", icon: User, label: "My Profile" },
];

export default function Sidebar() {
  return (
    <aside style={{
      width: 220, background: "var(--surface)", borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0,
      position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100
    }}>
      <div style={{ padding: "0 20px 28px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <FileText size={16} color="white" />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14 }}>JobAgent</div>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>AI-Powered</div>
          </div>
        </div>
      </div>

      <nav style={{ padding: "16px 12px", flex: 1 }}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === "/"} style={({ isActive }) => ({
            display: "flex", alignItems: "center", gap: 10,
            padding: "9px 12px", borderRadius: 8, marginBottom: 2,
            fontSize: 14, fontWeight: 500, transition: "all 0.15s",
            background: isActive ? "var(--accent-glow)" : "transparent",
            color: isActive ? "var(--accent)" : "var(--muted2)",
            borderLeft: isActive ? "2px solid var(--accent)" : "2px solid transparent",
          })}>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: "16px 20px", borderTop: "1px solid var(--border)" }}>
        <div style={{
          fontSize: 11, color: "var(--muted)", background: "var(--surface2)",
          padding: "8px 10px", borderRadius: 6, lineHeight: 1.5
        }}>
          🟡 Mock data mode<br />
          <span style={{ color: "var(--muted2)" }}>Add API keys to go live</span>
        </div>
      </div>
    </aside>
  );
}
