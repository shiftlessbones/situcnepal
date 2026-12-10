"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function HistorySection() {
  const { historyData = [], historySection = {} } = useWebsiteContent();
  const historyEvents = Array.isArray(historyData) ? historyData : [];
  const [activeEventId, setActiveEventId] = useState(null);
  const timelineScrollRef = useRef(null);

  const currentEvent =
    historyEvents.find((event) => event.id === activeEventId) || historyEvents[0];
  if (!currentEvent) return null;

  const scrollTimeline = (direction) => {
    if (timelineScrollRef.current) {
      const scrollAmount = direction === "left" ? -250 : 250;
      timelineScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section className="w-full border-b border-slate-200 bg-white px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4">
        <div className="border-b-2 border-slate-100 pb-2">
          <span className="mb-1 block text-xs font-black uppercase tracking-widest text-[#DC143C]">
            {historySection.eyebrow || "GLORIOUS HISTORY"}
          </span>
          <h2 className="text-xl font-black tracking-tight text-slate-900 md:text-2xl">
            {historySection.title || "Our Journey"}
          </h2>
          <div className="mt-2 h-1 w-16 rounded border border-[#DC143C] bg-[#FFEE8C]" />
        </div>

        <div className="grid w-full grid-cols-1 items-center gap-4 rounded-lg border border-slate-300 bg-slate-50 p-4 shadow-sm md:grid-cols-12 md:p-5">
          <div className="flex flex-col gap-2 md:col-span-8">
            <div className="flex items-center gap-3">
              <span className="rounded border border-[#DC143C] bg-[#FFEE8C] px-3 py-1 text-xs font-black text-[#171717]">
                {currentEvent.yearBS}
              </span>
              <span className="text-xs font-bold text-slate-600">
                ({currentEvent.yearAD})
              </span>
            </div>

            <h3 className="text-lg font-black leading-tight text-[#DC143C] md:text-2xl">
              {currentEvent.title}
            </h3>

            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
              {currentEvent.description}
            </p>
          </div>

          <div className="flex items-center justify-center md:col-span-4">
            <div
              className="hidden w-full max-w-[220px] flex-col items-center justify-center rounded-lg border-2 px-4 py-3 text-center shadow-sm md:flex"
              style={{ backgroundColor: "#DC143C", borderColor: "#FFEE8C" }}
            >
              <Star
                aria-hidden="true"
                className="mb-1 h-5 w-5"
                style={{ fill: "#FFEE8C", color: "#FFEE8C" }}
              />
              <span className="text-2xl font-black tracking-wider text-white">
                {currentEvent.yearBS}
              </span>
              <span className="mt-1 text-xs font-bold uppercase tracking-widest text-white">
                {historySection.milestoneLabel || "HISTORICAL MILESTONE"}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[900px] overflow-hidden rounded-lg bg-[#90DEFF] px-10 py-3 shadow-sm">
          <button
            aria-label="Scroll timeline left"
            className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-white shadow-md"
            onClick={() => scrollTimeline("left")}
            style={{ color: "#DC143C", borderColor: "#DC143C" }}
            type="button"
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5 stroke-[3]" />
          </button>

          <button
            aria-label="Scroll timeline right"
            className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-white shadow-md"
            onClick={() => scrollTimeline("right")}
            style={{ color: "#DC143C", borderColor: "#DC143C" }}
            type="button"
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5 stroke-[3]" />
          </button>

          <div
            className="no-scrollbar flex items-center gap-0 overflow-x-auto scroll-smooth px-12 py-2"
            ref={timelineScrollRef}
          >
            {historyEvents.map((item, index) => {
              const isSelected = item.id === currentEvent.id;

              return (
                <div className="flex shrink-0 items-center" key={item.id}>
                  <button
                    aria-current={isSelected ? "step" : undefined}
                    className="group flex cursor-pointer flex-col items-center gap-2 px-3 transition-all"
                    onClick={() => setActiveEventId(item.id)}
                    type="button"
                  >
                    <span
                      className={`text-sm font-black transition-colors md:text-base ${
                        isSelected ? "underline underline-offset-4" : ""
                      }`}
                      style={{
                        color: isSelected ? "#DC143C" : "#FFFFFF",
                      }}
                    >
                      {item.yearBS.replace(" BS", "")}
                    </span>

                    <Star
                      aria-hidden="true"
                      className={`h-6 w-6 transition-transform ${
                        isSelected ? "scale-125" : "group-hover:scale-110"
                      }`}
                      style={{
                        fill: isSelected ? "#DC143C" : "#FFEE8C",
                        color: "#DC143C",
                      }}
                    />
                  </button>

                  {index < historyEvents.length - 1 ? (
                    <div className="mx-1 h-[3px] w-16 rounded-full bg-white md:w-28" />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
