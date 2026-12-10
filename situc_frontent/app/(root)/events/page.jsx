"use client";

import { EventCalendar } from "@/components/EventCalendar";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function EventsPage() {
  const { eventsData = [], nepaliCalendarData = {} } = useWebsiteContent();
  return <EventCalendar calendar={nepaliCalendarData} events={eventsData} />;
}
