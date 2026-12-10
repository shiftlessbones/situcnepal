'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Moon, Sun } from 'lucide-react'
import { useSiteTheme } from '@/components/SiteThemeProvider'

const Navbar = () => {
  const router = useRouter()
  const { theme, toggleTheme } = useSiteTheme()
  const logoClickCount = useRef(0)
  const [isSticky, setIsSticky] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const aboutLinks = [
    { label: 'Associate Organization', href: '/About_us/associate-organization' },
    { label: 'Bidhan', href: '/About_us/bidhan' },
    { label: 'Central Committee', href: '/About_us/central-committee' },
    { label: 'Introduction', href: '/About_us/introduction' },
    { label: 'Message from Chairman', href: '/About_us/message-from-chairman' },
    { label: 'Message from General Secretary', href: '/About_us/message-from-general-secretary' },
  ]

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 20)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogoClick = (event) => {
    event.preventDefault()
    logoClickCount.current += 1

    if (logoClickCount.current === 3) {
      logoClickCount.current = 0
      window.location.assign('https://www.situcnepal.org.np/')
      return
    }

    router.push('/')
  }

  return (
    <nav className="site-navbar sticky left-0 top-10 z-40 w-full bg-[#FFFFFF] shadow-sm border-b border-[#90DEFF]">
      <nav className="site-navbar-content mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 py-6 text-sm font-semibold tracking-wide text-[#171717] md:px-8">
        <Link href="/" onClick={handleLogoClick} className="inline-flex items-center">
          <Image
            src="/logo.png"
            alt="SITUC Logo"
            width={75}
            height={75}
            className={`h-auto w-16 origin-center transition-transform duration-300 ${
              isSticky ? 'scale-[0.625]' : 'scale-100'
            }`}
          />
        </Link>
        <button
          type="button"
          className="inline-flex items-center rounded border border-[#90DEFF] px-3 py-2 text-[#171717] lg:hidden"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-expanded={isMobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <ul className={`site-navbar-menu ${isMobileMenuOpen ? 'flex' : 'hidden'} absolute left-0 top-full w-full flex-col gap-2 border-t border-[#90DEFF] bg-[#FFFFFF] px-4 py-4 shadow-lg lg:static lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:shadow-none`}>
          <li>
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block py-2 transition-colors duration-200 hover:text-[#DC143C] lg:py-2">
              HOME
            </Link>
          </li>
          <li
            className="relative py-2 lg:py-2"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-1 transition-colors duration-200 hover:text-[#DC143C] focus:outline-none lg:w-auto"
              onClick={() => setIsOpen((open) => !open)}
            >
              ABOUT US
              <svg
                className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isOpen ? (
              <div className="site-navbar-dropdown relative left-0 mt-2 w-full rounded-md border border-[#90DEFF] bg-[#FFFFFF] py-2 shadow-xl z-50 lg:absolute lg:w-64">
                {aboutLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="site-navbar-dropdown-link block px-4 py-2 text-xs text-[#171717] hover:bg-[#90DEFF] hover:text-[#171717]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </li>
          <li
            className="relative py-2 lg:py-2"
            onMouseEnter={() => setIsDropdownOpen(true)}
            onMouseLeave={() => setIsDropdownOpen(false)}
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-1 transition-colors duration-200 hover:text-[#DC143C] focus:outline-none lg:w-auto"
              onClick={() => setIsDropdownOpen((open) => !open)}
            >
              CAMPAIGNS
              <svg
                className={`h-4 w-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isDropdownOpen ? (
              <div className="site-navbar-dropdown relative left-0 mt-2 w-full rounded-md border border-[#90DEFF] bg-[#FFFFFF] py-2 shadow-xl z-50 lg:absolute lg:w-48">
                <Link href="/campaigns/current" onClick={() => setIsMobileMenuOpen(false)} className="site-navbar-dropdown-link block px-4 py-2 text-xs text-[#171717] hover:bg-[#90DEFF] hover:text-[#171717]">
                  Current Campaigns
                </Link>
                <Link href="/campaigns/past" onClick={() => setIsMobileMenuOpen(false)} className="site-navbar-dropdown-link block px-4 py-2 text-xs text-[#171717] hover:bg-[#90DEFF] hover:text-[#171717]">
                  Past Victories
                </Link>
              </div>
            ) : null}
          </li>
          <li>
            <Link href="/policy" onClick={() => setIsMobileMenuOpen(false)} className="block py-2 transition-colors duration-200 hover:text-[#DC143C] lg:py-2">
              POLICY &amp; RESEARCH
            </Link>
          </li>
          <li>
            <Link href="/Newsroom" onClick={() => setIsMobileMenuOpen(false)} className="block py-2 transition-colors duration-200 hover:text-[#DC143C] lg:py-2">
              NEWSROOM
            </Link>
          </li>
          <li>
            <Link href="/projects" onClick={() => setIsMobileMenuOpen(false)} className="block py-2 transition-colors duration-200 hover:text-[#DC143C] lg:py-2">
              PROJECTS
            </Link>
          </li>
          <li>
            <Link href="/events" onClick={() => setIsMobileMenuOpen(false)} className="block py-2 transition-colors duration-200 hover:text-[#DC143C] lg:py-2">
              EVENTS
            </Link>
          </li>
          <li>
            <button
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              aria-pressed={theme === 'dark'}
              className="site-theme-toggle inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition-colors"
              onClick={toggleTheme}
              type="button"
            >
              {theme === 'dark'
                ? <Sun aria-hidden="true" className="h-4 w-4" />
                : <Moon aria-hidden="true" className="h-4 w-4" />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </li>
          <li>
            <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="inline-flex rounded bg-[#DC143C] px-4 py-2 text-xs font-bold tracking-wider text-[#FFFFFF] shadow-sm transition-all duration-200 hover:bg-[#FFEE8C] hover:text-[#171717]">
              CONTACT US
            </Link>
          </li>
        </ul>
      </nav>
    </nav>
  );
}

export default Navbar