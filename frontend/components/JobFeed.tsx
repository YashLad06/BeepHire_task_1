"use client";

import { useMemo, useState } from "react";
import type { Job } from "@/lib/feed";
import styles from "./JobFeed.module.css";

interface JobFeedProps {
  jobs: Job[];
}

function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export default function JobFeed({ jobs }: JobFeedProps) {
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [query, setQuery] = useState<string>("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const cities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const job of jobs) {
      counts.set(job.city, (counts.get(job.city) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (selectedCity !== "All" && job.city !== selectedCity) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        job.title.toLowerCase().includes(normalizedQuery) ||
        job.company.toLowerCase().includes(normalizedQuery) ||
        job.city.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [jobs, selectedCity, query]);

  const hasActiveFilters = selectedCity !== "All" || query.trim().length > 0;

  function handleResetFilters() {
    setSelectedCity("All");
    setQuery("");
  }

  function handleToggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.topRow}>
            <div className={styles.brandGroup}>
              <div className={styles.titleRow}>
                <h1 className={styles.title}>Beep hire Fresher's Feed</h1>
                <span className={styles.totalPill}>{jobs.length} roles</span>
              </div>
              <p className={styles.subtitle}>
                Entry-level, internship &amp; 0–1 yr openings · deduplicated &amp; newest first
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleTheme}
              className={styles.themeButton}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>

          <div className={styles.searchWrap}>
            <label htmlFor="job-search" className="sr-only">
              Search by role, company, or city
            </label>
            <span className={styles.searchIcon} aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <input
              id="job-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, company, or city..."
              className={styles.searchInput}
              autoComplete="off"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className={styles.clearSearchBtn}
                aria-label="Clear search"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <nav className={styles.cityBar} aria-label="Filter by city">
            <button
              type="button"
              onClick={() => setSelectedCity("All")}
              aria-pressed={selectedCity === "All"}
              className={`${styles.cityChip} ${selectedCity === "All" ? styles.cityChipActive : ""
                }`}
            >
              <span>All cities</span>
              <span className={styles.cityCount}>{jobs.length}</span>
            </button>

            {cities.map(([city, count]) => {
              const isActive = selectedCity === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  aria-pressed={isActive}
                  className={`${styles.cityChip} ${isActive ? styles.cityChipActive : ""}`}
                >
                  <span>{city}</span>
                  <span className={styles.cityCount}>{count}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.statusBar}>
          <p className={styles.statusText} aria-live="polite">
            Showing <strong>{filteredJobs.length}</strong> of {jobs.length} fresher jobs
            {selectedCity !== "All" ? ` in ${selectedCity}` : ""}
          </p>
          {hasActiveFilters && (
            <button type="button" onClick={handleResetFilters} className={styles.resetLink}>
              Reset filters
            </button>
          )}
        </div>

        {filteredJobs.length === 0 ? (
          <section className={styles.emptyState} aria-label="No matching jobs">
            <h2 className={styles.emptyTitle}>No fresher jobs match your filters</h2>
            <p className={styles.emptySubtitle}>
              Try clearing your search term or switching back to all cities.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className={styles.emptyButton}
            >
              Show all {jobs.length} jobs
            </button>
          </section>
        ) : (
          <ul className={styles.grid}>
            {filteredJobs.map((job) => (
              <li key={job.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <div className={styles.cardHeader}>
                    <h2 className={styles.jobTitle}>{job.title}</h2>
                    <span className={styles.expBadge}>{job.experience}</span>
                  </div>

                  <div className={styles.metaRow}>
                    <span className={styles.metaItem}>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.metaIcon}
                        aria-hidden="true"
                      >
                        <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
                        <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                      </svg>
                      <span>{job.company}</span>
                    </span>

                    <span className={styles.metaItem}>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.metaIcon}
                        aria-hidden="true"
                      >
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span>{job.city}</span>
                    </span>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <span className={styles.postedDate}>
                    Posted {formatDate(job.posted_on)}
                  </span>
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.applyLink}
                  >
                    <span>View role</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M7 17 17 7M7 7h10v10" />
                    </svg>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
