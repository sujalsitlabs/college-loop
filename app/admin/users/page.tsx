import { getAllUsers } from "@/lib/queries";
import { AdminUserRole } from "@/components/admin-user-role";

export default async function AdminUsersPage() {
  const users = await getAllUsers();
  return (
    <div className="overflow-hidden rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left">
          <tr>
            <th className="p-3">Student</th>
            <th className="p-3">USN</th>
            <th className="p-3">Contact</th>
            <th className="p-3">Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t">
              <td className="p-3">
                {user.full_name}
                <p className="text-xs text-muted-foreground">
                  {user.branch || "—"} {user.year ? `· Year ${user.year}` : ""}
                </p>
              </td>
              <td className="p-3">{user.usn}</td>
              <td className="p-3">
                {user.email}
                <p className="text-xs text-muted-foreground">{user.phone}</p>
              </td>
              <td className="p-3">
                <AdminUserRole userId={user.id} role={user.role} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
