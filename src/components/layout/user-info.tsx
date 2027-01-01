import { getCurrentUser } from "@/lib/auth";
import { UserMenu } from "./user-menu";
import type { DeveloperLevel } from "@/lib/levels";

export const dynamic = "force-dynamic";

export async function UserInfo() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return (
    <UserMenu
      user={{
        name: user.name,
        username: user.username,
        avatar: user.avatar,
        xp: user.xp,
        level: user.level as DeveloperLevel,
      }}
    />
  );
}
