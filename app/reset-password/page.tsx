import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ResetPasswordForm } from "@/components/auth-form";
import { ShieldCheck } from "lucide-react";

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 py-8">
      <Card className="rounded-2xl border border-border/80 shadow-md">
        <CardHeader className="space-y-1.5 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl font-bold">Set New Password</CardTitle>
          <CardDescription className="text-sm">
            Your identity has been verified via the secure email link. Enter your new password below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResetPasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
