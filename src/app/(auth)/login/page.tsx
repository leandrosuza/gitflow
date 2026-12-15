import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Heading, Text } from "@/components/ui/text";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function LoginPage() {
  return (
    <AuthShell>
      <Card variant="auth">
        <CardHeader>
          <Heading variant="h2">Sign in</Heading>
          <Text variant="muted" className="mt-2">
            Welcome back! Enter your credentials to continue
          </Text>
        </CardHeader>
        <CardContent className="mt-10">
          <LoginForm />
          <Text variant="caption" className="mt-6 text-center">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-accent hover:underline transition-colors">
              Sign up
            </Link>
          </Text>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
