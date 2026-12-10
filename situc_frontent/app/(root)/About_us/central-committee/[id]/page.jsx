"use client";

import { CentralCommitteeCard } from "@/components/CentralCommitteeCard";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function CentralCommitteeMemberPage() {
  const { id } = useParams();
  const { centralCommitteeMembers = [] } = useWebsiteContent();
  const member = centralCommitteeMembers.find(
    (item) => String(item.id) === String(id),
  );

  if (!member) {
    return (
      <main className="min-h-[60vh] bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-lg font-bold text-slate-800">Committee member not found.</p>
          <Link
            href="/About_us/central-committee"
            className="mt-5 inline-flex rounded-full bg-[#DC143C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#b30f31]"
          >
            Back to the committee
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-slate-50 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/About_us/central-committee"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:border-[#DC143C]/30 hover:text-[#DC143C]"
        >
          <span aria-hidden="true">←</span>
          All committee members
        </Link>

        <div className="mt-6">
          <CentralCommitteeCard member={member} />
        </div>

        <section
          className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-9"
          aria-label={`${member.name} profile summary`}
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#DC143C]">
            Member profile · ID {String(member.id).padStart(2, "0")}
          </p>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            About {member.name}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{member.bio}</p>
        </section>
      </div>
    </main>
  );
}