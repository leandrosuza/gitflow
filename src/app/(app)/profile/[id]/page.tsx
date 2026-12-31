import { Suspense, use } from "react";
import { ProfileTemplate } from "@/components/profile/profile-template";
import { findDeveloperProfile, OWN_PROFILE } from "@/lib/developers";

function ProfileByIdContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const profile = findDeveloperProfile(id) ?? OWN_PROFILE;

  return <ProfileTemplate user={profile} isOwnProfile={false} />;
}

export default function ProfileByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ProfileByIdContent params={params} />
    </Suspense>
  );
}
