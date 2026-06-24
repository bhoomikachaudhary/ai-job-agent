import { chromium } from "playwright";
import path from "path";

const SESSION_PATH = path.resolve("linkedin-session");

// ── get browser with saved session ───────────────────────
async function getBrowser(headless = false) {
  return await chromium.launchPersistentContext(SESSION_PATH, {
    headless,
    channel: "chrome",
    args: ["--disable-blink-features=AutomationControlled", "--no-sandbox", "--disable-setuid-sandbox"],
    viewport: { width: 1280, height: 800 },
  });
}

// ── check LinkedIn session ────────────────────────────────
export async function checkLinkedInSession() {
  const context = await getBrowser(true);
  const page = await context.newPage();
  try {
    await page.goto("https://www.linkedin.com/feed/", { waitUntil: "domcontentloaded", timeout: 15000 });
    return page.url().includes("/feed");
  } catch { return false; }
  finally { await context.close(); }
}

// ── LinkedIn login ────────────────────────────────────────
export async function loginLinkedIn() {
  const context = await getBrowser(false);
  const page = await context.newPage();
  await page.goto("https://www.linkedin.com/login");
  console.log("⏳ Waiting for LinkedIn login...");
  await page.waitForURL("**/feed/**", { timeout: 120000 });
  console.log("✅ LinkedIn login successful.");
  await context.close();
  return { success: true };
}

// ── detect ATS type from URL ──────────────────────────────
function detectATS(url = "") {
  if (url.includes("linkedin.com")) return "linkedin";
  if (url.includes("myworkdayjobs.com") || url.includes("workday.com")) return "workday";
  if (url.includes("greenhouse.io") || url.includes("boards.greenhouse")) return "greenhouse";
  if (url.includes("lever.co")) return "lever";
  if (url.includes("icims.com")) return "icims";
  if (url.includes("smartrecruiters.com")) return "smartrecruiters";
  if (url.includes("naukri.com")) return "naukri";
  if (url.includes("indeed.com")) return "indeed";
  return "unknown";
}

// ── generic field filler ──────────────────────────────────
async function fillField(page, selectors, value) {
  if (!value) return false;
  for (const sel of selectors) {
    try {
      const el = page.locator(sel).first();
      if (await el.count() > 0) {
        await el.fill(String(value));
        return true;
      }
    } catch {}
  }
  return false;
}

// ── fill common personal info fields ─────────────────────
async function fillPersonalInfo(page, profile) {
  const firstName = profile.name?.split(" ")[0] || "";
  const lastName = profile.name?.split(" ").slice(1).join(" ") || "";

  await fillField(page, ['input[name*="first" i]', 'input[placeholder*="first name" i]', 'input[id*="first" i]'], firstName);
  await fillField(page, ['input[name*="last" i]', 'input[placeholder*="last name" i]', 'input[id*="last" i]'], lastName);
  await fillField(page, ['input[name*="email" i]', 'input[type="email"]', 'input[placeholder*="email" i]'], profile.email);
  await fillField(page, ['input[name*="phone" i]', 'input[type="tel"]', 'input[placeholder*="phone" i]', 'input[placeholder*="mobile" i]'], profile.phone);
  await fillField(page, ['input[name*="city" i]', 'input[placeholder*="city" i]', 'input[name*="location" i]'], profile.preferredLocations?.[0] || "");
  await fillField(page, ['input[name*="linkedin" i]', 'input[placeholder*="linkedin" i]'], `https://linkedin.com/in/${firstName.toLowerCase()}`);

  // Handle selects - pick first non-empty option
  const selects = await page.locator("select").all();
  for (const sel of selects) {
    const val = await sel.inputValue().catch(() => "");
    if (!val) {
      const opts = await sel.locator("option").all();
      for (const opt of opts) {
        const txt = await opt.textContent();
        if (txt?.trim() && !txt.toLowerCase().includes("select") && !txt.toLowerCase().includes("choose")) {
          await sel.selectOption({ label: txt.trim() }).catch(() => {});
          break;
        }
      }
    }
  }
}

// ── ATS-specific fillers ──────────────────────────────────
async function fillWorkday(page, profile) {
  await page.waitForSelector('[data-automation-id="legalNameSection"]', { timeout: 8000 }).catch(() => {});
  await fillField(page, ['[data-automation-id="legalName-firstName"] input', 'input[id*="firstName"]'], profile.name?.split(" ")[0] || "");
  await fillField(page, ['[data-automation-id="legalName-lastName"] input', 'input[id*="lastName"]'], profile.name?.split(" ").slice(1).join(" ") || "");
  await fillField(page, ['[data-automation-id="email"] input', 'input[type="email"]'], profile.email);
  await fillField(page, ['[data-automation-id="phone"] input', 'input[type="tel"]'], profile.phone);
}

async function fillGreenhouse(page, profile) {
  await fillField(page, ['#first_name', 'input[name="job_application[first_name]"]'], profile.name?.split(" ")[0] || "");
  await fillField(page, ['#last_name', 'input[name="job_application[last_name]"]'], profile.name?.split(" ").slice(1).join(" ") || "");
  await fillField(page, ['#email', 'input[name="job_application[email]"]'], profile.email);
  await fillField(page, ['#phone', 'input[name="job_application[phone]"]'], profile.phone);
  await fillField(page, ['#job_application_location', 'input[name="job_application[location]"]'], profile.preferredLocations?.[0] || "");
}

async function fillLever(page, profile) {
  await fillField(page, ['input[name="name"]', '#name'], profile.name);
  await fillField(page, ['input[name="email"]', '#email'], profile.email);
  await fillField(page, ['input[name="phone"]', '#phone'], profile.phone);
  await fillField(page, ['input[name="location"]', '#location'], profile.preferredLocations?.[0] || "");
  // Lever often has LinkedIn field
  await fillField(page, ['input[name="urls[LinkedIn]"]', 'input[placeholder*="linkedin" i]'], `https://linkedin.com/in/${profile.name?.split(" ")[0]?.toLowerCase()}`);
}

async function fillLinkedInEasyApply(page, profile) {
  await page.waitForTimeout(1000);
  await fillField(page, ['input[id*="phoneNumber"]', 'input[aria-label*="Phone" i]'], profile.phone);
  
  const numericInputs = await page.locator('input[type="number"]').all();
  for (const input of numericInputs) {
    const val = await input.inputValue().catch(() => "");
    if (!val) await input.fill("0").catch(() => {});
  }

  const radioGroups = await page.locator("fieldset").all();
  for (const group of radioGroups) {
    const checked = await group.locator('input[type="radio"]:checked').count().catch(() => 1);
    if (checked === 0) {
      await group.locator('input[type="radio"]').first().check().catch(() => {});
    }
  }
}

// ── LinkedIn Easy Apply (fully automatic) ────────────────
export async function autoApplyLinkedIn(job, profile, coverLetter = "") {
  const context = await getBrowser(false);
  const page = await context.newPage();
  try {
    await page.goto(job.applyUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2000);

    const easyApplyBtn = page.locator('button:has-text("Easy Apply")').first();
    if (await easyApplyBtn.count() === 0) {
      await context.close();
      return { success: false, error: "no_easy_apply" };
    }
    await easyApplyBtn.click();
    await page.waitForTimeout(2000);

    let steps = 0;
    while (steps < 10) {
      steps++;
      await fillLinkedInEasyApply(page, profile);

      if (coverLetter) {
        const clField = page.locator('textarea[id*="cover"], textarea[placeholder*="cover" i]').first();
        if (await clField.count() > 0) await clField.fill(coverLetter).catch(() => {});
      }

      await page.waitForTimeout(800);

      const submitBtn = page.locator('button[aria-label*="Submit application"], button:has-text("Submit application")').first();
      if (await submitBtn.count() > 0) {
        await submitBtn.click();
        await page.waitForTimeout(2000);
        await context.close();
        return { success: true, method: "linkedin_easy_apply" };
      }

      const nextBtn = page.locator('button[aria-label*="Continue"], button:has-text("Next"), button:has-text("Review")').first();
      if (await nextBtn.count() > 0) {
        await nextBtn.click();
        await page.waitForTimeout(1200);
        continue;
      }

      const modal = page.locator('.jobs-easy-apply-modal').first();
      if (await modal.count() === 0) {
        await context.close();
        return { success: true, method: "linkedin_easy_apply" };
      }
      break;
    }
    await context.close();
    return { success: false, error: "incomplete" };
  } catch (err) {
    await context.close();
    return { success: false, error: err.message };
  }
}

// ── Non-Easy Apply: pre-fill + pause for user ─────────────
export async function prefillAndPause(job, profile, coverLetter = "") {
  const ats = detectATS(job.applyUrl);
  console.log(`🤖 Pre-filling ${ats} form for: ${job.title}`);

  const context = await getBrowser(false); // visible browser
  const page = await context.newPage();

  try {
    await page.goto(job.applyUrl, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page.waitForTimeout(3000);

    // Fill based on ATS type
    switch (ats) {
      case "workday":     await fillWorkday(page, profile); break;
      case "greenhouse":  await fillGreenhouse(page, profile); break;
      case "lever":       await fillLever(page, profile); break;
      default:            await fillPersonalInfo(page, profile); break;
    }

    // Try to fill cover letter if present
    if (coverLetter) {
      await fillField(page, [
        'textarea[name*="cover" i]', 'textarea[id*="cover" i]',
        'textarea[placeholder*="cover" i]', 'textarea[placeholder*="letter" i]',
        '#cover_letter', 'textarea[name="cover_letter"]'
      ], coverLetter);
    }

    // Inject a visible banner so user knows what to do
    await page.evaluate(() => {
      const banner = document.createElement("div");
      banner.innerHTML = `
        <div style="position:fixed;top:0;left:0;right:0;z-index:999999;background:#6366f1;color:white;
          padding:14px 20px;font-family:sans-serif;font-size:15px;font-weight:600;
          display:flex;justify-content:space-between;align-items:center;box-shadow:0 2px 10px rgba(0,0,0,0.3)">
          <span>✅ AI pre-filled your details — review and click Submit when ready</span>
          <span style="font-size:13px;opacity:0.8">JobAgent Auto-Fill</span>
        </div>`;
      document.body.prepend(banner);
      document.body.style.paddingTop = "52px";
    });

    console.log(`✅ Pre-filled ${ats} form for ${job.title} — waiting for user to submit...`);

    // Wait up to 5 minutes for user to submit (page URL changes or closes)
    const startUrl = page.url();
    let submitted = false;
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(5000);
      const currentUrl = page.url().catch?.() || page.url();
      if (typeof currentUrl === "string" && currentUrl !== startUrl) {
        submitted = true;
        break;
      }
      // Check if page was closed
      if (page.isClosed()) { submitted = true; break; }
    }

    await context.close().catch(() => {});
    return {
      success: true,
      method: "prefill_manual_submit",
      message: submitted ? "Form submitted!" : "Form was pre-filled — please check if you submitted."
    };

  } catch (err) {
    await context.close().catch(() => {});
    return { success: false, error: err.message };
  }
}

// ── Main auto-apply router ────────────────────────────────
export async function autoApplyJob(job, profile, coverLetter = "") {
  const loggedIn = await checkLinkedInSession();
  if (!loggedIn) return { success: false, error: "not_logged_in", message: "Please log in to LinkedIn first." };

  if (job.easyApply) {
    const result = await autoApplyLinkedIn(job, profile, coverLetter);
    if (result.success) return result;
    // fallback to prefill if easy apply fails
  }

  // Non-easy apply or easy apply fallback → pre-fill + pause
  return await prefillAndPause(job, profile, coverLetter);
}

// ── Batch auto-apply ──────────────────────────────────────
export async function batchAutoApply(jobs, profile, coverLetters = {}) {
  const results = [];
  for (const job of jobs) {
    const cl = coverLetters[job.id] || "";
    const result = await autoApplyJob(job, profile, cl);
    results.push({ jobId: job.id, jobTitle: job.title, company: job.company, ...result });
    await new Promise(r => setTimeout(r, 3000));
  }
  return results;
}