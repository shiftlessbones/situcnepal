import Image from "next/image";
import Link from "next/link";

export const CentralCommitteeCard = ({ member }) => {
  const isLead = member.priority === 1;
  const detailsPath = `/About_us/central-committee/${member.id}`;

  return (
    <article
      className={`group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
        isLead ? "md:col-span-2 md:grid md:grid-cols-[0.9fr_1.1fr]" : ""
      }`}
    >
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#d9f4ff] via-[#f2fbff] to-[#fff2ad] ${
          isLead ? "h-64 md:h-full md:min-h-[22rem]" : "h-64"
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-12 h-48 w-48 rounded-full border-[24px] border-white/40"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-[#DC143C]/[0.06]"
        />

        <span className="absolute left-5 top-5 rounded-full border border-white/80 bg-white/80 px-3 py-1.5 text-xs font-bold tracking-widest text-slate-600 shadow-sm backdrop-blur">
          MEMBER {String(member.id).padStart(2, "0")}
        </span>

        {member.photo ? (
          <Image
            src={member.photo}
            alt={`Portrait of ${member.name}`}
            fill
            sizes={isLead ? "(max-width: 768px) 100vw, 40vw" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="relative grid h-36 w-36 place-items-center rounded-full border-4 border-white/80 bg-white/75 text-5xl font-black tracking-tight text-[#DC143C] shadow-lg"
          >
            {member.initials || "CM"}
          </span>
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#DC143C]">
          {isLead ? "Committee Leadership" : "Central Committee"}
        </p>
        <h2 className="mt-3 text-2xl font-black leading-tight tracking-tight text-slate-900 sm:text-3xl">
          {member.name}
        </h2>
        <p className="mt-2 text-base font-semibold text-slate-600">{member.position}</p>
        <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#90DEFF]" />
          {member.organization}
        </div>

        <div className="mt-auto pt-7">
          <Link
            href={detailsPath}
            aria-label={`View profile for ${member.name}`}
            className="inline-flex items-center gap-3 rounded-full bg-[#DC143C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#b30f31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC143C]"
          >
            View full profile
            <span aria-hidden="true" className="text-lg leading-none transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
};
