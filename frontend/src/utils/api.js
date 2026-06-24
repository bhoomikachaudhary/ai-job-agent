const BASE = import.meta.env.VITE_API_URL || "/api";

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getProfile: () => req("GET", "/profile"),
  saveProfile: (data) => req("POST", "/profile", data),
  searchJobs: (params) => req("GET", `/jobs?${new URLSearchParams(params)}`),
  scoreJobs: (jobs) => req("POST", "/jobs/score", { jobs }),
  generateCoverLetter: (job) => req("POST", "/cover-letter", { job }),
  getApplications: () => req("GET", "/applications"),
  addApplication: (data) => req("POST", "/applications", data),
  updateApplication: (id, data) => req("PATCH", `/applications/${id}`, data),
  deleteApplication: (id) => req("DELETE", `/applications/${id}`),
  getLinkedInStatus: () => req("GET", "/linkedin/status"),
  loginLinkedIn: () => req("POST", "/linkedin/login"),
  autoApply: (job, coverLetter) => req("POST", "/auto-apply", { job, coverLetter }),
  batchAutoApply: (jobs, coverLetters) => req("POST", "/auto-apply/batch", { jobs, coverLetters }),
  getStats: () => req("GET", "/stats"),
};
