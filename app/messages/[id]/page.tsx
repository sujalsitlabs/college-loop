import { notFound } from "next/navigation";
import { ChatWorkspace } from "@/components/chat-workspace";
import { requireProfile } from "@/lib/auth";
import {
  getConversationById,
  getConversationsForUser,
  getMessagesForConversation,
} from "@/lib/queries";

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireProfile();
  const { id } = await params;

  const [{ conversations, schemaMissing }, activeConversation, messages] = await Promise.all([
    getConversationsForUser(profile.id),
    getConversationById(id, profile.id),
    getMessagesForConversation(id),
  ]);

  if (!activeConversation && !schemaMissing) {
    notFound();
  }

  return (
    <ChatWorkspace
      profile={profile}
      conversations={conversations}
      activeConversation={activeConversation}
      initialMessages={messages}
      schemaMissing={schemaMissing}
    />
  );
}
