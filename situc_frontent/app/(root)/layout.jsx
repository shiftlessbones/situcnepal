"use client";
import SplashScreen from '@/components/SplashScreen'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Header from "@/components/Header"
import Navbar from "@/components/Navbar"
import Footer from '@/components/Footer';
import { WebsiteContentProvider } from "@/components/WebsiteContentProvider";


export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const [isLoading, setIsLoading] = useState(isHomePage);

  useEffect(() => {
    if (isLoading) return;
  }, [isLoading]);

  return (
    <WebsiteContentProvider key={pathname}>
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] bg-fixed bg-no-repeat bg-center text-[#171717]">
        {isLoading && isHomePage ? (
          <SplashScreen finishLoading={() => setIsLoading(false)} />
        ) : (
          <>
            <Header />
            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
          </>
        )}
      </div>
    </WebsiteContentProvider>
  );
}


