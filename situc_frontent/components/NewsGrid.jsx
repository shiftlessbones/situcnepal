'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function NewsGrid() {
  const { newsItems = [] } = useWebsiteContent();
  if (newsItems.length < 4) return null;

  const featuredNews = newsItems[0];
  const secondaryNews = newsItems.slice(1, 3);
  const sidebarNews = newsItems[3];

  const getValidImage = (imgSrc) =>
    imgSrc && typeof imgSrc === 'string' && imgSrc.trim() !== ''
      ? imgSrc
      : '/logo.png';

  return (
    <section className="w-full bg-[#FFFFFF] py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-8">
            <Link
              href={featuredNews.link}
              className="group bg-[#FFFFFF] p-4 rounded-sm shadow-sm hover:shadow-md transition-shadow flex flex-col border border-[#90DEFF]"
            >
              <div className="relative w-full aspect-[16/9] bg-[#90DEFF] rounded-sm overflow-hidden">
                <Image
                  src={getValidImage(featuredNews.image)}
                  alt={featuredNews.title}
                  fill
                  sizes="(max-width: 1200px) 100vw, 66vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="eager"
                />
                <span className="absolute top-3 left-3 bg-[#DC143C] text-[#FFFFFF] text-xs font-bold uppercase tracking-wider px-3 py-1 shadow">
                  {featuredNews.category}
                </span>
              </div>

              <div className="mt-4">
                <h3 className="text-xl md:text-2xl font-bold text-[#171717] leading-snug group-hover:text-[#DC143C] transition-colors">
                  {featuredNews.title}
                </h3>
                <p className="text-[#171717] text-sm mt-2 leading-relaxed">
                  {featuredNews.excerpt}
                </p>
              </div>
            </Link>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {secondaryNews.map((item) => (
                <Link
                  key={item.id}
                  href={item.link}
                  className="group bg-[#FFFFFF] p-3 rounded-sm shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between border border-[#90DEFF]"
                >
                  <div>
                    <div className="relative w-full aspect-[16/9] bg-[#90DEFF] rounded-sm overflow-hidden mb-3">
                      <Image
                        src={getValidImage(item.image)}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <span className="text-[11px] font-bold text-[#DC143C] uppercase tracking-wider block mb-1">
                      {item.category}
                    </span>
                    <h4 className="text-base font-bold text-[#171717] leading-snug group-hover:text-[#DC143C] transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-[#171717] text-xs mt-1.5 leading-relaxed line-clamp-3">
                      {item.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#FFFFFF] p-5 rounded-sm shadow-sm flex flex-col justify-between border border-[#90DEFF]">
            <div>
              <div className="flex items-center space-x-2 text-[#171717] font-bold text-lg mb-4 pb-2 border-b border-[#90DEFF]">
                <svg className="w-5 h-5 fill-current text-[#DC143C]" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                </svg>
                <span>SITUC Audio & Podcast</span>
              </div>

              <div className="relative w-full aspect-[16/10] bg-[#90DEFF] rounded-sm overflow-hidden mb-4">
                <Image
                  src={getValidImage(sidebarNews.image)}
                  alt={sidebarNews.title}
                  fill
                  sizes="(max-width: 1200px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>

              <h3 className="text-base font-extrabold text-[#171717] mb-2 leading-snug">
                {sidebarNews.title}
              </h3>
              <p className="text-[#171717] text-xs leading-relaxed mb-4">
                &quot;{sidebarNews.excerpt}&quot;
              </p>

              <div className="mb-6 rounded border border-[#90DEFF] bg-[#FFFFFF] p-3 text-center text-xs text-[#171717]">
                Audio briefing coming soon.
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#90DEFF]">
              <div className="bg-[#FFEE8C] text-[#171717] p-4 rounded-sm text-center">
                <span className="text-xs font-bold uppercase tracking-wider block text-[#DC143C]">
                  Listen On The Go
                </span>
                <span className="text-sm font-extrabold block mt-0.5">
                  SITUC AUDIO BRIEFING
                </span>
              </div>

              <Link
                href="/Newsroom"
                className="block text-center border-2 border-[#DC143C] text-[#DC143C] hover:bg-[#DC143C] hover:text-[#FFFFFF] transition-colors text-xs font-extrabold uppercase py-2 tracking-wider"
              >
                More Stories From Newsroom
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}