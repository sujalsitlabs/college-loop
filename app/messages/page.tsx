import { ChatWorkspace } from "@/components/chat-workspace";
import { requireProfile } from "@/lib/auth";
import { getConversationsForUser } from "@/lib/queries";

export default async function MessagesPage() {
  const profile = await requireProfile();
  const { conversations, schemaMissing } = await getConversationsForUser(profile.id);

  return (
    <ChatWorkspace
      profile={profile}
      conversations={conversations}
      activeConversation={null}
      schemaMissing={schemaMissing}
    />
  );
}
