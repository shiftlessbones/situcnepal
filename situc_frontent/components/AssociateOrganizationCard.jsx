import Link from "next/link";
import Image from "next/image";

function OrganizationLogo({ organization }) {
  if (organization.logo) {
    return (
      <div className="relative h-24 w-full">
        <Image
          src={organization.logo}
          alt={`${organization.name} logo`}
          fill
          sizes="160px"
          className="object-contain"
        />
      </div>
    );
  }

  const commonProps = {
    viewBox: "0 0 120 92",
    role: "img",
    "aria-label": `${organization.name} logo`,
    className: "h-24 w-full",
  };

  if (organization.logoType === "gear") {
    return (
      <svg {...commonProps}>
        <circle cx="60" cy="42" r="29" fill="#FFFFFF" stroke="#DC143C" strokeWidth="4" />
        <path
          d="M60 22v40M40 42h40M46 28l28 28M74 28 46 56"
          stroke="#DC143C"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="60" cy="42" r="12" fill="#FFEE8C" stroke="#171717" strokeWidth="3" />
        <path d="M37 75h46" stroke="#171717" strokeWidth="3" />
        <text x="60" y="87" textAnchor="middle" fill="#171717" fontSize="10" fontWeight="800">
          {organization.shortName}
        </text>
      </svg>
    );
  }

  if (organization.logoType === "building") {
    return (
      <svg {...commonProps}>
        <path
          d="M27 69V32h20v37M47 69V20h29v49M76 69V39h18v30"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="3"
        />
        <path d="M54 30h15M54 40h15M54 50h15M34 42h7M82 48h6" stroke="#90DEFF" strokeWidth="4" />
        <path d="M21 70h78" stroke="#DC143C" strokeWidth="5" strokeLinecap="round" />
        <text x="60" y="87" textAnchor="middle" fill="#171717" fontSize="10" fontWeight="800">
          {organization.shortName}
        </text>
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path
        d="M60 30c-10-8-21-11-34-9v42c13-2 24 1 34 9 10-8 21-11 34-9V21c-13-2-24 1-34 9Z"
        fill="#FFFFFF"
        stroke="#171717"
        strokeWidth="3"
      />
      <path d="M60 30v42" stroke="#171717" strokeWidth="3" />
      <path
        d="M34 33c7 0 13 2 19 6M67 39c6-4 12-6 19-6"
        stroke="#DC143C"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text x="60" y="87" textAnchor="middle" fill="#171717" fontSize="10" fontWeight="800">
        {organization.shortName}
      </text>
    </svg>
  );
}

export default function AssociateOrganizationCard({ organization }) {
  const detailsPath = `/About_us/associate-organization/${organization.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sky-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg">
      <div className="flex min-h-40 items-center justify-center bg-gradient-to-br from-sky-50 via-white to-amber-50 px-8 py-6">
        <OrganizationLogo organization={organization} />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-700">
            {organization.sector}
          </p>
          <h2 className="text-xl font-bold leading-snug text-slate-900">
            {organization.name}
          </h2>
        </div>

        <p className="mb-6 flex-1 text-sm leading-6 text-slate-600">
          {organization.description}
        </p>

        <Link
          href={detailsPath}
          aria-label={`View details for ${organization.name}`}
          className="inline-flex w-fit items-center gap-2 rounded-md bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
        >
          View details <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}