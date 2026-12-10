"use client";

import { CentralCommitteeCard } from "@/components/CentralCommitteeCard";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function CentralCommitteePage() {
  const { centralCommitteeMembers = [] } = useWebsiteContent();
  const orderedCentralCommitteeMembers = centralCommitteeMembers;

  return (
    <main className="relative min-h-[70vh] overflow-hidden bg-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[#90DEFF]/35 via-white to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <header className="mb-12 flex flex-col gap-8 border-b border-slate-200/80 pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#DC143C]/15 bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#DC143C] shadow-sm">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#DC143C]" />
              SITUC Nepal · Leadership
            </p>
            <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Central Committee
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Meet the leaders working together to represent our members and strengthen the
              workers&apos; movement across Nepal.
            </p>
          </div>

          <div className="flex w-fit items-center gap-4 rounded-2xl border border-white bg-white/90 px-5 py-4 shadow-sm">
            <span className="text-4xl font-black tracking-tight text-[#DC143C]">
              {String(orderedCentralCommitteeMembers.length).padStart(2, "0")}
            </span>
            <span className="max-w-24 text-xs font-bold uppercase leading-5 tracking-wider text-slate-500">
              Committee members
            </span>
          </div>
        </header>

        <section aria-label="Central committee members">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                Meet the committee
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Leadership and representatives of SITUC Nepal
              </p>
            </div>
            <span className="rounded-full bg-[#FFEE8C]/70 px-4 py-2 text-xs font-bold text-slate-700">
              {orderedCentralCommitteeMembers.length} profiles
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {orderedCentralCommitteeMembers.map((member) => (
              <CentralCommitteeCard key={member.id} member={member} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
