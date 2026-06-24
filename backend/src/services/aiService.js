import Groq from "groq-sdk";

const getGroq = () => new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function scoreJobMatch(job, userProfile) {
  const prompt = `You are a job matching AI. Analyze how well this job matches the candidate's profile.

CANDIDATE PROFILE:
Name: ${userProfile.name}
Skills: ${userProfile.skills.join(", ")}
Experience: ${userProfile.experience}
Preferred Locations: ${userProfile.preferredLocations.join(", ")}
Job Preferences: ${userProfile.jobPreferences}

JOB:
Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Required Skills: ${job.skills.join(", ")}
Description: ${job.description.substring(0, 500)}

Respond ONLY with a JSON object, no markdown, no explanation:
{
  "score": <number 0-100>,
  "verdict": "<Excellent Match|Strong Match|Good Match|Weak Match|Poor Match>",
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "reason": "<2 sentence explanation>"
}`;

  const response = await getGroq().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    max_tokens: 500,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.choices[0].message.content.trim();
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

export async function generateCoverLetter(job, userProfile) {
  const prompt = `Write a professional, concise cover letter for this job application.

CANDIDATE:
Name: ${userProfile.name}
Skills: ${userProfile.skills.join(", ")}
Projects: ${userProfile.projects.map((p) => `${p.name}: ${p.description}`).join("; ")}
Education: ${userProfile.education}

JOB:
Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Description: ${job.description.substring(0, 600)}

Write a 3-paragraph cover letter:
1. Strong opening with role and enthusiasm
2. Relevant skills and specific project experience
3. Closing with call to action

Keep it under 250 words. Tone: professional but not robotic. Do NOT use placeholder brackets like [Your Name].
Start directly with "Dear Hiring Manager,"`;

  const response = await getGroq().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    max_tokens: 800,
    messages: [{ role: "user", content: prompt }],
  });

  return response.choices[0].message.content.trim();
}

export async function batchScoreJobs(jobs, userProfile) {
  const results = await Promise.all(
    jobs.map(async (job) => {
      try {
        const match = await scoreJobMatch(job, userProfile);
        return { ...job, match };
      } catch (err) {
        console.error(`Scoring failed for ${job.id}:`, err.message);
        return {
          ...job,
          match: {
            score: 0,
            verdict: "Error",
            matchedSkills: [],
            missingSkills: [],
            reason: "Could not score this job.",
          },
        };
      }
    })
  );
  return results.sort((a, b) => b.match.score - a.match.score);
}
