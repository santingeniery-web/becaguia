import type { Metadata } from "next";
import { ChatApp } from "@/components/chat/ChatApp";
import { providerConfig } from "@/lib/ai/gemini";

export const metadata: Metadata = { title: "Tutor virtual" };
export const dynamic = "force-dynamic";

export default async function ChatPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const question = typeof q === "string" ? q.slice(0, 300) : undefined;
  return <ChatApp initialQuestion={question} smartAvailable={providerConfig().enabled} />;
}
