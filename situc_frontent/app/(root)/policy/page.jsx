"use client";

import { PolicyResearch } from "@/components/PolicyResearch";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function PolicyAndResearchPage() {
  const { constitutionData = {}, policyResearchData = {} } = useWebsiteContent();
  return <PolicyResearch data={policyResearchData} constitution={constitutionData} />;
}
