import { EmptyState } from "@/components/layout/empty-state";
import { PageBanner } from "@/components/layout/page-banner";

export default function TeamsPage() {
  return (
    <div>
      <PageBanner
        title="Teams"
        description="Organize your teams, manage permissions, and collaborate seamlessly across repositories."
      />
      <div className="max-w-7xl mx-auto px-6 py-8">
        <EmptyState
          title="No teams"
          description="GitHub teams and their repositories will be listed here."
        />
      </div>
    </div>
  );
}
