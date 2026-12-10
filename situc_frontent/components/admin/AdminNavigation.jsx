"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { adminApi, getAdminCsrfToken } from "@/components/admin/adminApi";
import { useSiteTheme } from "@/components/SiteThemeProvider";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/content", label: "Website content" },
  { href: "/admin/content/homepage-hero", label: "Homepage hero" },
  { href: "/admin/submissions", label: "Submissions" },
  { href: "/admin/users", label: "Add user" },
  { href: "/admin/change-password", label: "Change password" },
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useSiteTheme();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  const handleSignOut = async () => {
    setSigningOut(true);
    setError("");
    try {
      const csrfToken = await getAdminCsrfToken();
      await adminApi("/api/admin/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: "{}",
      });
      router.replace("/admin/login");
    } catch (requestError) {
      setError(requestError.message || "Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-7 gap-y-3 px-5 py-3 sm:px-8">
        <Link className="flex shrink-0 items-center gap-3" href="/admin" aria-label="SITUC admin dashboard">
          <Image
            alt="SITUC logo"
            className="h-11 w-11 object-contain"
            height={44}
            src="/logo.png"
            width={44}
          />
          <span className="hidden text-sm font-extrabold tracking-tight text-slate-900 sm:inline">
            SITUC Admin
          </span>
        </Link>

        <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" aria-label="Admin navigation">
          {links.map((link) => {
            const active = link.href === "/admin"
              ? pathname === link.href
              : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  active
                    ? "bg-rose-50 text-rose-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-rose-700"
                }`}
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div aria-label="Color theme" className="admin-theme-switch" role="group">
            <button
              aria-label="Use light theme"
              aria-pressed={theme === "light"}
              data-active={theme === "light"}
              onClick={() => setTheme("light")}
              type="button"
            >
              <Sun aria-hidden="true" size={15} />
              <span>Light</span>
            </button>
            <button
              aria-label="Use dark theme"
              aria-pressed={theme === "dark"}
              data-active={theme === "dark"}
              onClick={() => setTheme("dark")}
              type="button"
            >
              <Moon aria-hidden="true" size={15} />
              <span>Dark</span>
            </button>
          </div>
          <Link className="hidden text-xs font-semibold text-slate-500 hover:text-rose-700 lg:inline" href="/">
            View site
          </Link>
          <button
            className="rounded bg-rose-700 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-800 disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-sm"
            disabled={signingOut}
            onClick={handleSignOut}
            type="button"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
      {error ? (
        <p className="border-t border-rose-100 bg-rose-50 px-5 py-2 text-center text-sm text-rose-800" role="alert">
          {error}
        </p>
      ) : null}
    </header>
  );
}
