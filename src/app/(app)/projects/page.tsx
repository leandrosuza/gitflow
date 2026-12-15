import { EmptyState } from "@/components/layout/empty-state";
import { PageBanner } from "@/components/layout/page-banner";

export default function ProjectsPage() {
  return (
    <div>
      <PageBanner
        title="Projects"
        description="Manage your GitHub Projects, track progress, and organize your work with powerful project boards."
      />
      <div className="max-w-7xl mx-auto px-6 py-8">
        <EmptyState
          title="No projects"
          description="GitHub Projects boards will be listed here."
        />
      </div>
    </div>
  );
}
