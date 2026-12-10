import React from 'react'
import NewsGrid from '@/components/NewsGrid';

const newsroom = () => {
  return (
    <div className="w-full py-20 px-4 md:px-8 bg-[#FFFFFF]">
      <div className="text-center mb-8 px-4 md:px-8">
        <h2 className="text-3xl md:text-4xl font-bold text-[#171717] tracking-tight block">
          News & Press Releases
        </h2>
        <div className="w-16 h-1 bg-[#DC143C] mx-auto my-3"></div>
        <p className="text-[#171717] text-sm md:text-base max-w-2xl mx-auto font-medium">
          Latest news, media coverage, and audio statements from across SITUC and our affiliate trade unions.
        </p>
      </div>

      <NewsGrid />
    </div>
  )
}

export default newsroom