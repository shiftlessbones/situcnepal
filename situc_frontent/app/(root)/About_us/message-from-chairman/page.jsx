"use client";

import { LeadershipMessage } from "@/components/LeadershipMessage";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function PresidentMessagePage() {
  const { leadershipMessages = [] } = useWebsiteContent();
  const presidentMessage = leadershipMessages.find((leader) => leader.id === "president");
  return <LeadershipMessage leader={presidentMessage} />;
}
