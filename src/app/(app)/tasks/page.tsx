import { EmptyState } from "@/components/layout/empty-state";
import { PageBanner } from "@/components/layout/page-banner";

export default function TasksPage() {
  return (
    <div>
      <PageBanner
        title="Tasks"
        description="Track your tasks, manage issues and pull requests, and stay on top of your development workflow."
      />
      <div className="max-w-7xl mx-auto px-6 py-8">
        <EmptyState
          title="No tasks"
          description="Tasks created from issues and pull requests will be listed here."
        />
      </div>
    </div>
  );
}
