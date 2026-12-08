import fs from "node:fs";
import path from "node:path";

export interface Job {
  id: string;
  title: string;
  company: string;
  city: string;
  experience: string;
  posted_on: string;
  url: string;
}

const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai",
};

function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/** Normalize city names using known aliases and consistent title casing. */
export function normalizeCity(city: string): string {
  const cleaned = city.trim().replace(/\s+/g, " ");
  return CITY_ALIASES[cleaned.toLowerCase()] ?? toTitleCase(cleaned);
}

/** Smallest number of years a post accepts. 'Fresher'/'Internship' = 0. */
export function minYears(experience: string): number | null {
  const normalized = experience.toLowerCase();
  if (normalized.includes("fresher") || normalized.includes("intern")) {
    return 0;
  }
  const matches = normalized.match(/\d+/g);
  if (!matches || matches.length === 0) {
    return null;
  }
  return Math.min(...matches.map((n) => Number.parseInt(n, 10)));
}

/** A post is for freshers if it accepts 0 or 1 years. */
export function isFresher(job: Job): boolean {
  const years = minYears(job.experience);
  return years !== null && years <= 1;
}

/** Remove the same post listed twice (same company + title + normalized city, case-insensitive). */
export function dedupe(jobs: Job[]): Job[] {
  const seen = new Set<string>();
  const out: Job[] = [];

  for (const job of jobs) {
    const key = [
      job.company.trim().toLowerCase(),
      job.title.trim().toLowerCase(),
      normalizeCity(job.city).toLowerCase(),
    ].join("\u0000");

    if (!seen.has(key)) {
      seen.add(key);
      out.push(job);
    }
  }

  return out;
}

/** Clean, deduplicate, filter for freshers, and sort newest first. */
export function fresherFeed(jobs: Job[]): Job[] {
  return dedupe(jobs)
    .filter(isFresher)
    .map((job) => ({
      ...job,
      city: normalizeCity(job.city),
    }))
    .sort((a, b) => b.posted_on.localeCompare(a.posted_on));
}

/** Read and process ../data/jobs.json (or ./data/jobs.json) on the server. */
export function loadFresherFeedFromDisk(): Job[] {
  const candidates = [
    path.join(process.cwd(), "..", "data", "jobs.json"),
    path.join(process.cwd(), "data", "jobs.json"),
  ];
  const filePath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!filePath) {
    throw new Error(`Could not find jobs.json in: ${candidates.join(", ")}`);
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  const jobs = JSON.parse(raw) as Job[];
  return fresherFeed(jobs);
}
