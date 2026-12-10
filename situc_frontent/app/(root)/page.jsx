'use client'

import { useState, useEffect } from 'react'
import Hero from '@/components/Hero'
import NewsGrid from '@/components/NewsGrid'
import FeatureCard from '@/components/FeatureCard'
import VisionSection from '@/components/VisionSection'
import TimelineSection from '@/components/TimelineSection'
export default function Page() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    // The code we want to run
    console.log("The Count is :", count)

    // Optional return function for cleanup
    return () => {
      console.log("Cleaning up...")
    }
  }, [count]) // The dependency array

  return (
    <>
      <Hero />
      <FeatureCard />
      <VisionSection />
      <TimelineSection />
      <NewsGrid />
    </>
  )
}