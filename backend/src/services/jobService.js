import { mockLinkedInJobs } from "../data/mockJobs.js";

export async function searchLinkedInJobs(query = {}) {
  const useMock =
    process.env.USE_MOCK_DATA === "true" ||
    !process.env.JSEARCH_API_KEY ||
    process.env.JSEARCH_API_KEY === "your_rapidapi_key_here";

  if (useMock) return filterMockJobs(query);

  try {
    return await fetchJSearchJobs(query);
  } catch (err) {
    console.error("JSearch failed, using mock:", err.message);
    return filterMockJobs(query);
  }
}

function filterMockJobs({ keywords = "", location = "", jobType = "" }) {
  let jobs = [...mockLinkedInJobs];
  if (keywords) {
    const kw = keywords.toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(kw) ||
        j.skills.some((s) => s.toLowerCase().includes(kw)) ||
        j.description.toLowerCase().includes(kw)
    );
  }
  if (location) {
    const loc = location.toLowerCase();
    jobs = jobs.filter((j) => j.location.toLowerCase().includes(loc));
  }
  if (jobType === "easy_apply") {
    jobs = jobs.filter((j) => j.easyApply);
  }
  return jobs;
}

async function fetchJSearchJobs({ keywords = "java developer", location = "Noida India", experience = "" }) {
  // Build experience-aware query
  const expMap = { fresher: "fresher entry level", "1-2": "1 2 years experience", "2-5": "2 3 4 5 years experience", "5+": "senior 5+ years experience" };
  const expKeyword = expMap[experience] || "";
  const fullQuery = expKeyword ? `${keywords} ${expKeyword} in ${location}` : `${keywords} in ${location}`;

  const params = new URLSearchParams({
    query: fullQuery,
    num_pages: "1",
    date_posted: "week",
    country: "in",
  });

  console.log("JSearch URL:", `https://jsearch.p.rapidapi.com/search-v2?${params}`);

  const res = await fetch(`https://jsearch.p.rapidapi.com/search-v2?${params}`, {
    method: "GET",
    headers: {
      "x-rapidapi-key": process.env.JSEARCH_API_KEY,
      "x-rapidapi-host": "jsearch.p.rapidapi.com",
    },
  });

  const body = await res.text();
  console.log("JSearch status:", res.status);
  console.log("JSearch response:", body.substring(0, 600));

  if (!res.ok) throw new Error(`JSearch API error: ${res.status} - ${body}`);

  const data = JSON.parse(body);

  // search-v2 may return data inside different keys
  const jobs = Array.isArray(data) ? data :
               Array.isArray(data.data) ? data.data :
               Array.isArray(data.data?.jobs) ? data.data.jobs :
               Array.isArray(data.jobs) ? data.jobs :
               Array.isArray(data.results) ? data.results : [];

  console.log(`JSearch returned ${jobs.length} jobs`);

  return jobs.map((job) => ({
    id: job.job_id || job.id || String(Math.random()),
    title: job.job_title || job.title || "Unknown",
    company: job.employer_name || job.company || "Unknown",
    location: [job.job_city, job.job_state, job.job_country].filter(Boolean).join(", ") || job.location || "",
    type: job.job_employment_type || "Full-time",
    experience: job.job_required_experience?.required_experience_in_months
      ? `${Math.round(job.job_required_experience.required_experience_in_months / 12)} years`
      : "Not specified",
    salary: job.job_min_salary && job.job_max_salary
      ? `₹${job.job_min_salary} - ${job.job_max_salary}`
      : "Not disclosed",
    postedAt: job.job_posted_at_datetime_utc
      ? new Date(job.job_posted_at_datetime_utc).toLocaleDateString("en-IN")
      : "Recently",
    easyApply: !!(job.job_apply_is_direct || job.job_apply_link?.includes("linkedin") || job.job_publisher?.toLowerCase().includes("linkedin")),
    description: job.job_description || "",
    skills: job.job_required_skills || [],
    applyUrl: job.job_apply_link || job.job_google_link || "",
    companyLogo: job.employer_logo || null,
  }));
}