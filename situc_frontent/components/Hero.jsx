"use client";

import Image from "next/image";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

const Hero = () => {
  const { homeHeroContent = {} } = useWebsiteContent();

  return (
    <section className="relative w-full h-[260px] sm:h-[300px] md:h-[340px] overflow-hidden">
      <div
        className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'linear-gradient(135deg, #171717 0%, #4b1f26 55%, #DC143C 100%)',
        }}
      >
      </div>
      {homeHeroContent.imageUrl ? (
        <Image
          alt={homeHeroContent.imageAlt || ""}
          className="object-cover"
          fill
          priority
          sizes="100vw"
          src={homeHeroContent.imageUrl}
          unoptimized
        />
      ) : null}
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#171717]/75 via-[#171717]/40 to-transparent" />

      <div className="absolute inset-0 z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-center px-4 md:px-8">
        <div className="flex items-center justify-start bg-[#DC143C] px-5 py-3 shadow-md">
          <h1 className="text-2xl font-black tracking-wider text-[#FFFFFF] sm:text-3xl md:text-4xl">
            {homeHeroContent.title || "WELCOME"}
          </h1>
        </div>

        <div className="flex max-w-[460px] items-center justify-start bg-[#90DEFF]/95 px-4 py-2 shadow-sm sm:max-w-[520px]">
          <p className="text-xs font-semibold tracking-wide text-[#171717] sm:text-sm">
            {homeHeroContent.subtitle || "We are Socialist Independent Trade Union Confederation"}
          </p>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#FFEE8C] to-transparent pointer-events-none" />
    </section>
  );
};

export default Hero;