"use client";

import { PoliticalCampaign } from "@/components/PoliticalCampaign";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function PoliticalCampaignPage() {
  const { politicalCampaignData = {} } = useWebsiteContent();
  return <PoliticalCampaign data={politicalCampaignData} />;
}
