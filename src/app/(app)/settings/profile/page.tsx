import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { ProfileSettingsForm } from "./profile-settings-form";
import { syncGitHubProfile } from "@/lib/github-api";

function ProfileSettingsContent() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg flex items-center justify-center"><p className="text-fg-muted">Loading...</p></div>}>
      <ProfileSettingsPageAsync />
    </Suspense>
  );
}

async function ProfileSettingsPageAsync() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-fg-muted">Please log in to access settings</p>
      </div>
    );
  }

  // Sincroniza automaticamente com GitHub se passou mais de 5 minutos
  const FIVE_MINUTES = 5 * 60 * 1000;
  const shouldSync = !user.githubUpdatedAt || (Date.now() - new Date(user.githubUpdatedAt).getTime() > FIVE_MINUTES);

  if (shouldSync) {
    try {
      await syncGitHubProfile(user.id);
      // Recarrega o usuário com dados atualizados
      const updatedUser = await getCurrentUser();
      if (updatedUser) {
        return <ProfileSettingsForm user={updatedUser} />;
      }
    } catch (error) {
      console.error("Failed to sync with GitHub on page load:", error);
      // Continua mesmo se falhar a sincronização
    }
  }

  return <ProfileSettingsForm user={user} />;
}

export default ProfileSettingsContent;
