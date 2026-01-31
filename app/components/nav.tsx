"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/app/lib/supabase/client";

type NavItem = {
  label: string;
  href: string;
  protected?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Dashboard", href: "/dashboard", protected: true },
  { label: "Overview", href: "/dashboard/overview", protected: true },
];

export function Nav() {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      setIsAuthenticated(!!data.user);
    });
  }, []);

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.protected || isAuthenticated
  );

  return (
    <nav className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-semibold text-emerald-700"
        >
          Promise Tracker <span aria-hidden="true">🤝</span>
        </Link>

        <div className="flex items-center gap-1">
          {visibleItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-100 text-emerald-900"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {isAuthenticated ? (
          <form action="/auth/sign-out" method="post">
            <button
              type="submit"
              className="inline-flex h-9 items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              Sign out
            </button>
          </form>
        ) : (
          <Link
            href="/auth/sign-in"
            className="inline-flex h-9 items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}
