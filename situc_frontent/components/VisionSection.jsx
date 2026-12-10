import React from 'react';
import * as LucideIcons from "lucide-react";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function VisionCards() {
  const { visionData = [] } = useWebsiteContent();

  return (
    <section className="w-full bg-[#FFFFFF] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <div>
          <span className="text-xs font-black uppercase tracking-wider block mb-1 text-[#DC143C]">
            Core Objectives
          </span>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-[#171717]">
            Our vision : Prosperity
          </h2>
          <div className="w-12 h-1.5 mt-2 rounded bg-[#FFEE8C]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visionData.map((card) => {
            const IconComponent = LucideIcons[card.icon] || LucideIcons.Circle;

            return (
              <div
                key={card.id}
                className="bg-[#FFFFFF] p-6 rounded-xl border-l-4 border-[#90DEFF] shadow-md flex flex-col justify-start"
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 bg-[#FFEE8C] text-[#171717] border border-[#DC143C]">
                  <IconComponent className="w-5 h-5 stroke-[2.5]" />
                </div>

                <h3 className="text-base font-extrabold mb-2 leading-snug text-[#171717]">
                  {card.title}
                </h3>

                <p className="text-xs font-semibold leading-relaxed text-[#171717]">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}