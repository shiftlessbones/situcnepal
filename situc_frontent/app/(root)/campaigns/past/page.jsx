"use client";

import { PastVictoriesTimeline } from "@/components/PastVictoriesTimeline";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function PastVictoriesPage() {
  const { pastVictoriesData = {} } = useWebsiteContent();
  return <PastVictoriesTimeline data={pastVictoriesData} />;
}
