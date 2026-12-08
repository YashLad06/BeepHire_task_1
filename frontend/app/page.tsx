import JobFeed from "@/components/JobFeed";
import { loadFresherFeedFromDisk } from "@/lib/feed";

export default function HomePage() {
  const fresherJobs = loadFresherFeedFromDisk();
  return <JobFeed jobs={fresherJobs} />;
}
