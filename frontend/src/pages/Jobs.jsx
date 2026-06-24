import { useState, useEffect } from "react";
import { Search, Zap, MapPin, Clock, ExternalLink, FileText, CheckCircle, Filter, Bot, LogIn, Play } from "lucide-react";
import { api } from "../utils/api";

const verdictColor = {
  "Excellent Match": "green", "Strong Match": "green",
  "Good Match": "blue", "Weak Match": "yellow", "Poor Match": "red", "Error": "red"
};

const scoreColor = (s) => s >= 80 ? "var(--green)" : s >= 60 ? "var(--accent)" : s >= 40 ? "var(--yellow)" : "var(--red)";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [search, setSearch] = useState({ keywords: "java developer", location: "Noida", jobType: "", experience: "" });
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [generatingCL, setGeneratingCL] = useState(false);
  const [addedJobs, setAddedJobs] = useState(new Set());
  const [toast, setToast] = useState("");
  const [linkedInStatus, setLinkedInStatus] = useState(null);
  const [applyingJob, setApplyingJob] = useState(null);
  const [batchApplying, setBatchApplying] = useState(false);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    api.getLinkedInStatus().then(d => setLinkedInStatus(d.loggedIn)).catch(() => setLinkedInStatus(false));
  }, []);

  const loginLinkedIn = async () => {
    showToast("🌐 Opening LinkedIn login... log in then close the browser.");
    try {
      await api.loginLinkedIn();
      setLinkedInStatus(true);
      showToast("✅ LinkedIn logged in!");
    } catch (e) { showToast("Login failed: " + e.message); }
  };

  const autoApply = async (job) => {
    if (!linkedInStatus) return showToast("⚠️ Please log in to LinkedIn first.");
    setApplyingJob(job.id);
    showToast(`🤖 Auto-applying to ${job.title}...`);
    try {
      const result = await api.autoApply(job, coverLetter);
      if (result.success) {
        setAddedJobs(prev => new Set([...prev, job.id]));
        showToast(`✅ Applied to ${job.title}!`);
      } else {
        showToast(`❌ ${result.message}`);
      }
    } catch (e) { showToast("Auto-apply failed: " + e.message); }
    setApplyingJob(null);
  };

  const batchApply = async () => {
    if (!linkedInStatus) return showToast("⚠️ Please log in to LinkedIn first.");
    const easyJobs = jobs.filter(j => j.easyApply);
    if (!easyJobs.length) return showToast("No Easy Apply jobs in results.");
    setBatchApplying(true);
    showToast(`🤖 Batch applying to ${easyJobs.length} Easy Apply jobs...`);
    try {
      const { results } = await api.batchAutoApply(easyJobs, {});
      const success = results.filter(r => r.success).length;
      showToast(`✅ Applied to ${success}/${easyJobs.length} jobs!`);
      setAddedJobs(prev => new Set([...prev, ...results.filter(r => r.success).map(r => r.jobId)]));
    } catch (e) { showToast("Batch apply failed: " + e.message); }
    setBatchApplying(false);
  };

  const searchJobs = async () => {
    setLoading(true);
    setJobs([]);
    setSelectedJob(null);
    setCoverLetter("");
    try {
      const { jobs: results } = await api.searchJobs(search);
      setJobs(results);
    } catch (e) { showToast("Search failed: " + e.message); }
    setLoading(false);
  };

  const scoreAll = async () => {
    if (!jobs.length) return;
    setScoring(true);
    try {
      const scored = await api.scoreJobs(jobs);
      setJobs(scored);
      showToast("✅ AI scoring complete!");
    } catch (e) { showToast("Scoring failed: " + e.message); }
    setScoring(false);
  };

  const genCoverLetter = async (job) => {
    setGeneratingCL(true);
    setCoverLetter("");
    try {
      const { coverLetter: cl } = await api.generateCoverLetter(job);
      setCoverLetter(cl);
    } catch (e) { showToast("Cover letter failed: " + e.message); }
    setGeneratingCL(false);
  };

  const addToTracker = async (job) => {
    try {
      await api.addApplication({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        location: job.location,
        applyUrl: job.applyUrl,
        easyApply: job.easyApply,
        status: "pending",
        matchScore: job.match?.score || 0,
        matchVerdict: job.match?.verdict || "",
        coverLetter: coverLetter || "",
      });
      setAddedJobs(prev => new Set([...prev, job.id]));
      showToast(`✅ ${job.title} added to tracker!`);
    } catch (e) { showToast("Failed to add: " + e.message); }
  };

  const openApply = (job) => {
    window.open(job.applyUrl, "_blank");
    if (!addedJobs.has(job.id)) addToTracker(job);
  };

  return (
    <div style={{ display: "flex", gap: 20, height: "calc(100vh - 80px)" }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, background: "var(--surface)",
          border: "1px solid var(--border)", padding: "12px 18px", borderRadius: 10,
          fontSize: 14, zIndex: 999, boxShadow: "0 4px 20px rgba(0,0,0,0.4)"
        }}>{toast}</div>
      )}

      {/* Left: Search + Job List */}
      <div style={{ width: 420, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto" }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Find Jobs</h1>
          <p style={{ fontSize: 13, color: "var(--muted2)" }}>Search → Score → Auto Apply</p>
        </div>

        {/* LinkedIn status */}
        <div style={{
          padding: "10px 14px", borderRadius: 8, fontSize: 13,
          background: linkedInStatus ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)",
          border: `1px solid ${linkedInStatus ? "var(--green)" : "var(--yellow)"}`,
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8
        }}>
          <span style={{ color: linkedInStatus ? "var(--green)" : "var(--yellow)" }}>
            {linkedInStatus === null ? "⏳ Checking LinkedIn..." : linkedInStatus ? "✅ LinkedIn connected" : "⚠️ Not logged in to LinkedIn"}
          </span>
          {!linkedInStatus && linkedInStatus !== null && (
            <button className="btn btn-ghost btn-sm" onClick={loginLinkedIn} style={{ padding: "3px 10px" }}>
              <LogIn size={12} /> Login
            </button>
          )}
        </div>

        {/* Search bar */}
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Keywords</label>
              <input value={search.keywords} onChange={e => setSearch(s => ({ ...s, keywords: e.target.value }))}
                placeholder="java developer..." onKeyDown={e => e.key === "Enter" && searchJobs()} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Location</label>
              <input value={search.location} onChange={e => setSearch(s => ({ ...s, location: e.target.value }))}
                placeholder="Noida, Gurgaon..." onKeyDown={e => e.key === "Enter" && searchJobs()} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Experience</label>
              <select value={search.experience} onChange={e => setSearch(s => ({ ...s, experience: e.target.value }))}>
                <option value="">Any Experience</option>
                <option value="fresher">Fresher / Entry Level</option>
                <option value="1-2">1 - 2 Years</option>
                <option value="2-5">2 - 5 Years</option>
                <option value="5+">5+ Years</option>
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Filter</label>
              <select value={search.jobType} onChange={e => setSearch(s => ({ ...s, jobType: e.target.value }))}>
                <option value="">All Jobs</option>
                <option value="easy_apply">Easy Apply Only</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn btn-primary" onClick={searchJobs} disabled={loading} style={{ flex: 1 }}>
              <Search size={14} /> {loading ? "Searching..." : "Search"}
            </button>
            {jobs.length > 0 && (
              <button className="btn btn-ghost" onClick={scoreAll} disabled={scoring} style={{ flex: 1 }}>
                <Zap size={14} /> {scoring ? "Scoring..." : "AI Score"}
              </button>
            )}
          </div>
          {jobs.length > 0 && (
            <button className="btn btn-primary" onClick={batchApply} disabled={batchApplying}
              style={{ width: "100%", background: "linear-gradient(135deg, #6366f1, #22d3ee)", marginTop: 8 }}>
              <Bot size={14} /> {batchApplying ? "Applying..." : `Auto Apply All Easy Apply (${jobs.filter(j => j.easyApply).length})`}
            </button>
          )}
        </div>

        {/* Job list */}
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          {loading && [...Array(4)].map((_, i) => (
            <div key={i} className="card" style={{ opacity: 0.5, height: 90, animation: "pulse 1.5s infinite" }} />
          ))}
          {!loading && jobs.map(job => (
            <div key={job.id} onClick={() => { setSelectedJob(job); setCoverLetter(""); }}
              className="card" style={{
                cursor: "pointer", transition: "all 0.15s", padding: "16px",
                border: selectedJob?.id === job.id ? "1px solid var(--accent)" : "1px solid var(--border)",
                background: selectedJob?.id === job.id ? "var(--accent-glow)" : "var(--surface)"
              }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 5, lineHeight: 1.4 }}>
                    {job.title}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--accent)", fontWeight: 600, marginBottom: 5 }}>
                    {job.company}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted2)", marginBottom: 6, display: "flex", alignItems: "center", gap: 4 }}>
                    <MapPin size={11} /> {job.location}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, color: "var(--muted)", display: "flex", alignItems: "center", gap: 3 }}>
                      <Clock size={10} /> {job.postedAt}
                    </span>
                    <span className="tag" style={{ fontSize: 11, padding: "2px 6px" }}>{job.experience}</span>
                    {job.easyApply && <span className="badge badge-green" style={{ fontSize: 10, padding: "2px 6px" }}>Easy Apply</span>}
                  </div>
                </div>
                {job.match && (
                  <div className="score-ring" style={{ border: `2px solid ${scoreColor(job.match.score)}`, color: scoreColor(job.match.score), flexShrink: 0 }}>
                    {job.match.score}
                  </div>
                )}
              </div>
            </div>
          ))}
          {!loading && jobs.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
              <Search size={32} style={{ marginBottom: 8, opacity: 0.3 }} />
              <p style={{ fontSize: 14 }}>Search to find jobs</p>
            </div>
          )}
        </div>
      </div>

      {/* Right: Job Detail */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {!selectedJob ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--muted)" }}>
            <div style={{ textAlign: "center" }}>
              <Filter size={48} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p>Select a job to view details</p>
            </div>
          </div>
        ) : (
          <div>
            {/* Header */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>{selectedJob.title}</h2>
                  <div style={{ fontSize: 14, color: "var(--muted2)", marginTop: 4 }}>{selectedJob.company} · {selectedJob.location}</div>
                  <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
                    <span className="tag">💼 {selectedJob.type}</span>
                    <span className="tag">📅 {selectedJob.experience}</span>
                    <span className="tag">💰 {selectedJob.salary}</span>
                    {selectedJob.easyApply && <span className="badge badge-green">Easy Apply</span>}
                  </div>
                </div>
                {selectedJob.match && (
                  <div style={{ textAlign: "center" }}>
                    <div className="score-ring" style={{
                      border: `3px solid ${scoreColor(selectedJob.match.score)}`,
                      color: scoreColor(selectedJob.match.score), width: 64, height: 64, fontSize: 18
                    }}>
                      {selectedJob.match.score}
                    </div>
                    <div style={{ fontSize: 11, marginTop: 4, color: "var(--muted2)" }}>{selectedJob.match.verdict}</div>
                  </div>
                )}
              </div>

              {selectedJob.match && (
                <div style={{ marginTop: 14, padding: 12, background: "var(--surface2)", borderRadius: 8 }}>
                  <p style={{ fontSize: 13, color: "var(--muted2)", marginBottom: 8 }}>{selectedJob.match.reason}</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {selectedJob.match.matchedSkills?.map(s => (
                      <span key={s} style={{ fontSize: 12, padding: "2px 8px", borderRadius: 20, background: "rgba(16,185,129,0.15)", color: "var(--green)" }}>✓ {s}</span>
                    ))}
                    {selectedJob.match.missingSkills?.map(s => (
                      <span key={s} style={{ fontSize: 12, padding: "2px 8px", borderRadius: 20, background: "rgba(239,68,68,0.1)", color: "var(--red)" }}>✗ {s}</span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                <button className="btn btn-primary"
                  onClick={() => autoApply(selectedJob)}
                  disabled={applyingJob === selectedJob.id}
                  style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}>
                  <Bot size={14} />
                  {applyingJob === selectedJob.id
                    ? "Applying..."
                    : selectedJob.easyApply
                      ? "Auto Apply (Easy Apply)"
                      : "Pre-fill & Open Form"}
                </button>
                <button className="btn btn-ghost" onClick={() => openApply(selectedJob)}>
                  <ExternalLink size={14} /> Open on LinkedIn
                </button>
                <button className="btn btn-ghost" onClick={() => genCoverLetter(selectedJob)} disabled={generatingCL}>
                  <FileText size={14} /> {generatingCL ? "Generating..." : "Cover Letter"}
                </button>
                {addedJobs.has(selectedJob.id) && (
                  <span className="btn btn-ghost" style={{ cursor: "default", color: "var(--green)" }}>
                    <CheckCircle size={14} /> Applied
                  </span>
                )}
              </div>
              {!selectedJob.easyApply && (
                <div style={{ marginTop: 10, padding: "10px 14px", background: "rgba(99,102,241,0.1)", borderRadius: 8, fontSize: 13, color: "var(--muted2)", border: "1px solid var(--accent)" }}>
                  💡 <strong style={{ color: "var(--text)" }}>Pre-fill mode:</strong> AI will open the application form and fill your details automatically. You review and click Submit.
                </div>
              )}
            </div>

            {/* Skills */}
            <div className="card" style={{ marginBottom: 16 }}>
              <h4 style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>Required Skills</h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {selectedJob.skills.map(s => <span key={s} className="tag">{s}</span>)}
              </div>
            </div>

            {/* Description */}
            <div className="card" style={{ marginBottom: 16 }}>
              <h4 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>Job Description</h4>
              <pre style={{ whiteSpace: "pre-wrap", fontSize: 13, color: "var(--muted2)", lineHeight: 1.7, fontFamily: "var(--font-body)" }}>
                {selectedJob.description}
              </pre>
            </div>

            {/* Cover Letter */}
            {(generatingCL || coverLetter) && (
              <div className="card">
                <h4 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>AI Cover Letter</h4>
                {generatingCL ? (
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>✍️ Writing your cover letter...</div>
                ) : (
                  <>
                    <textarea
                      value={coverLetter}
                      onChange={e => setCoverLetter(e.target.value)}
                      rows={12}
                      style={{ fontSize: 13, lineHeight: 1.7 }}
                    />
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(coverLetter)}>
                        Copy
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => addToTracker({ ...selectedJob })}>
                        Save with Application
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
