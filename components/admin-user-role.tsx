"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setUserRoleAction } from "@/lib/actions/admin";
import type { UserRole } from "@/lib/types";

export function AdminUserRole({ userId, role }: { userId: string; role: UserRole }) {
  const [pending, startTransition] = useTransition();
  return (
    <select
      className="h-9 rounded-md border bg-background px-2"
      defaultValue={role}
      disabled={pending}
      onChange={(event) => {
        const next = event.target.value as UserRole;
        startTransition(async () => {
          const result = await setUserRoleAction(userId, next);
          if (result.error) toast.error(result.error);
          else toast.success("Role updated");
        });
      }}
    >
      <option value="student">student</option>
      <option value="admin">admin</option>
    </select>
  );
}
