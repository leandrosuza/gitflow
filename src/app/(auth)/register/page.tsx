import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { Heading, Text } from "@/components/ui/text";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <AuthShell>
      <Card variant="auth">
        <CardHeader>
          <Heading variant="h2">Create account</Heading>
          <Text variant="muted" className="mt-2">
            Join thousands of developers managing their code with GitFlow
          </Text>
        </CardHeader>
        <CardContent className="mt-10">
          <RegisterForm />
        </CardContent>
      </Card>
    </AuthShell>
  );
}
