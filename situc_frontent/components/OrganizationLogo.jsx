import Image from "next/image";

export default function OrganizationLogo({
  logoUrl,
  organizationName,
  shortName,
  className = "",
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-100 bg-white ${className}`}
    >
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={`${organizationName} logo`}
          fill
          sizes="80px"
          className="object-contain p-2"
        />
      ) : (
        <span
          role="img"
          aria-label={`${organizationName} logo placeholder`}
          className="flex h-full w-full items-center justify-center bg-sky-50 px-2 text-center text-sm font-extrabold tracking-wide text-sky-800"
        >
          {shortName}
        </span>
      )}
    </div>
  );
}
