// Use the parent layout from (app) group which includes Navbar
// This file is optional but can be used for profile-specific layout overrides
export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
