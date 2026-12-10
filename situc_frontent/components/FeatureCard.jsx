'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

function FeatureCard({
  image,
  title,
  description,
  link = "#",
  buttonLabel = "Find Out More",
}) {
  const validImage = image && typeof image === 'string' && image.trim() !== '' ? image : '/logo.png';

  return (
    <div className="flex flex-col bg-[#FFFFFF] rounded-sm shadow-md hover:shadow-xl transition-shadow duration-300 border border-[#90DEFF] overflow-hidden group">
      <div className="relative w-full aspect-[16/10] bg-[#90DEFF] overflow-hidden">
        <Image
          src={validImage}
          alt={title || 'Feature Card'}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          unoptimized
        />
      </div>

      <div className="-mt-5 z-10 px-4">
        <div className="inline-block bg-[#DC143C] text-[#FFFFFF] font-extrabold text-base md:text-lg uppercase tracking-wide px-4 py-2 shadow-md">
          {title}
        </div>
      </div>

      <div className="flex flex-col justify-between flex-grow p-6 pt-4">
        <p className="text-[#171717] text-sm leading-relaxed mb-6 font-normal">
          {description}
        </p>

        <div>
          <Link
            href={link}
            className="inline-block bg-[#DC143C] hover:bg-[#90DEFF] hover:text-[#171717] text-[#FFFFFF] font-bold text-xs uppercase tracking-wider px-5 py-2.5 transition-colors duration-200 shadow-sm"
          >
            {buttonLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { navPageCards = [] } = useWebsiteContent();

  return (
    <section className="bg-[#FFFFFF] py-12">
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#DC143C]">
            Explore SITUC
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#171717] mt-2">
            Our Key Focus Areas
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {navPageCards.map((card) => (
            <FeatureCard
              key={card.id}
              title={card.title}
              description={card.description}
              image={card.image}
              link={card.link}
              buttonLabel={card.buttonLabel}
            />
          ))}
        </div>
      </section>
    </section>
  );
}