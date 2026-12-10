"use client";

import { IntroductionContent } from "@/components/IntroductionContent";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function IntroductionPage() {
  const { introductionData = {} } = useWebsiteContent();
  return <IntroductionContent data={introductionData} />;
}
