import { requireProfile } from "@/lib/auth";
import { ProfileForm } from "@/components/profile-form";

export default async function ProfilePage() {
  const profile = await requireProfile();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-3xl font-semibold">Seller & student profile</h1>
        <p className="text-sm text-muted-foreground">
          USN {profile.usn} is locked. Phone, email, hostel, and UPI are required to sell.
        </p>
      </div>
      <ProfileForm profile={profile} />
    </div>
  );
}
