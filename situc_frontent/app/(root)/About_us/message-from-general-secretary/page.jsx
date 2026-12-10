"use client";

import { LeadershipMessage } from "@/components/LeadershipMessage";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function VicePresidentMessagePage() {
  const { leadershipMessages = [] } = useWebsiteContent();
  const vicePresidentMessage = leadershipMessages.find(
    (leader) => leader.id === "vice-president",
  );
  return <LeadershipMessage leader={vicePresidentMessage} reverse />;
}
