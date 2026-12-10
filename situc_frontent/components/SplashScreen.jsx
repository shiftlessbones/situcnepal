"use client";

import { useEffect } from 'react';
import { animate } from 'animejs';
import Image from 'next/image';

const SplashScreen = ({ finishLoading }) => {
  useEffect(() => {
    const animation = animate('#logo', {
      scale: [1, 1.18, 1.25, 1.18, 1],
      duration: 900,
      ease: 'inOutExpo',
      onComplete: () => finishLoading?.(),
    });

    return () => animation.pause?.();
  }, [finishLoading]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FFFFFF]">
      <div className="rounded-full border-4 border-[#90DEFF] bg-[#FFEE8C] p-4 shadow-md">
        <Image
          id="logo"
          src="/logo.png"
          alt="Logo"
          width={200}
          height={200}
          loading="eager"
          priority
        />
      </div>
    </div>
  );
};

export default SplashScreen;