import { useState, useEffect } from "react";
import { Trash2, ExternalLink, ChevronDown, Briefcase } from "lucide-react";
import { api } from "../utils/api";

const STATUSES = ["pending", "applied", "reviewing", "interview", "rejected", "offer"];
const statusColor = { pending: "yellow", applied: "blue", reviewing: "blue", interview: "green", rejected: "red", offer: "green" };
const statusEmoji = { pending: "⏳", applied: "📤", reviewing: "🔍", interview: "🎯", rejected: "❌", offer: "🎉" };

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getApplications().then(data => { setApps(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    await api.updateApplication(id, { status, ...(status === "applied" ? { appliedAt: new Date() } : {}) });
    setApps(prev => prev.map(a => a._id === id ? { ...a, status } : a));
  };

  const deleteApp = async (id) => {
    if (!confirm("Remove this application?")) return;
    await api.deleteApplication(id);
    setApps(prev => prev.filter(a => a._id !== id));
  };

  const updateNotes = async (id, notes) => {
    await api.updateApplication(id, { notes });
    setApps(prev => prev.map(a => a._id === id ? { ...a, notes } : a));
  };

  const filtered = filter === "all" ? apps : apps.filter(a => a.status === filter);
  const counts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: apps.filter(a => a.status === s).length }), {});

  const scoreColor = (s) => s >= 80 ? "var(--green)" : s >= 60 ? "var(--accent)" : s >= 40 ? "var(--yellow)" : "var(--red)";

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700 }}>Applications</h1>
        <p style={{ color: "var(--muted2)", marginTop: 4, fontSize: 14 }}>Track every job you've applied to</p>
      </div>

      {/* Status filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <button
          className={`btn btn-sm ${filter === "all" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setFilter("all")}
        >
          All ({apps.length})
        </button>
        {STATUSES.map(s => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setFilter(s)}
          >
            {statusEmoji[s]} {s} {counts[s] > 0 && `(${counts[s]})`}
          </button>
        ))}
      </div>

      {loading && <div style={{ color: "var(--muted)", textAlign: "center", padding: 40 }}>Loading...</div>}

      {!loading && filtered.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "48px 0" }}>
          <Briefcase size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
          <p style={{ color: "var(--muted)", fontSize: 14 }}>
            {filter === "all" ? "No applications yet — go find some jobs!" : `No ${filter} applications`}
          </p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(app => (
          <div key={app._id} className="card" style={{ padding: 0, overflow: "hidden" }}>
            {/* Main row */}
            <div style={{ display: "flex", alignItems: "center", padding: "14px 16px", gap: 12 }}>
              {/* Score ring */}
              {app.matchScore > 0 && (
                <div className="score-ring" style={{
                  border: `2px solid ${scoreColor(app.matchScore)}`,
                  color: scoreColor(app.matchScore), width: 44, height: 44, fontSize: 13
                }}>
                  {app.matchScore}
                </div>
              )}

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{app.jobTitle}</div>
                <div style={{ fontSize: 13, color: "var(--muted2)" }}>{app.company} · {app.location}</div>
                {app.appliedAt && (
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
                    Applied {new Date(app.appliedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                )}
              </div>

              {/* Status dropdown */}
              <div style={{ position: "relative" }}>
                <select
                  value={app.status}
                  onChange={e => updateStatus(app._id, e.target.value)}
                  style={{
                    width: "auto", padding: "6px 28px 6px 10px", fontSize: 13,
                    background: "var(--surface2)", appearance: "none", cursor: "pointer",
                    fontWeight: 500
                  }}
                >
                  {STATUSES.map(s => <option key={s} value={s}>{statusEmoji[s]} {s}</option>)}
                </select>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setExpandedId(expandedId === app._id ? null : app._id)}>
                  <ChevronDown size={13} style={{ transform: expandedId === app._id ? "rotate(180deg)" : "", transition: "0.2s" }} />
                </button>
                {app.applyUrl && (
                  <a href={app.applyUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                    <ExternalLink size={13} />
                  </a>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => deleteApp(app._id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Expanded detail */}
            {expandedId === app._id && (
              <div style={{ padding: "0 16px 16px", borderTop: "1px solid var(--border)" }}>
                <div style={{ paddingTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6, fontWeight: 500 }}>MATCH VERDICT</div>
                    {app.matchVerdict ? (
                      <span className={`badge badge-${statusColor[app.status] || "gray"}`}>{app.matchVerdict}</span>
                    ) : <span style={{ fontSize: 13, color: "var(--muted)" }}>—</span>}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6, fontWeight: 500 }}>EASY APPLY</div>
                    <span style={{ fontSize: 13 }}>{app.easyApply ? "✅ Yes" : "❌ No"}</span>
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6, fontWeight: 500 }}>NOTES</div>
                    <textarea
                      defaultValue={app.notes || ""}
                      rows={2}
                      placeholder="Add notes, follow-up reminders..."
                      onBlur={e => updateNotes(app._id, e.target.value)}
                      style={{ fontSize: 13 }}
                    />
                  </div>
                  {app.coverLetter && (
                    <div style={{ gridColumn: "1 / -1" }}>
                      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6, fontWeight: 500 }}>COVER LETTER</div>
                      <pre style={{
                        whiteSpace: "pre-wrap", fontSize: 12, color: "var(--muted2)",
                        background: "var(--surface2)", padding: 12, borderRadius: 8,
                        fontFamily: "var(--font-body)", lineHeight: 1.6, maxHeight: 200, overflowY: "auto"
                      }}>
                        {app.coverLetter}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
