"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";

import { BackButton } from "@/components/ui/back-button";
import { useAuthActions, useAuthState, displayName } from "@/hooks/use-auth";
import { absoluteImage } from "@/lib/format";
import { saveRecentSearch } from "@/lib/recent-searches";
import { SITE } from "@/lib/site";
import { CartLink } from "./header/cart-link";
import { NAV_LINKS } from "./header/nav-links";
import { openQuickMenu } from "./quick-menu";
import { SearchAutocomplete } from "./header/search-autocomplete";
import { UserMenu } from "./header/user-menu";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { user, isAuthenticated, hydrated } = useAuthState();
  const { logout } = useAuthActions();
  const avatarSrc = absoluteImage(user?.avatarUrl);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userName = displayName(user);

  const handleSearchSubmit = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;

      saveRecentSearch(trimmed);
      void router.push(`/products?q=${encodeURIComponent(trimmed)}`);
      setSearchOpen(false);
      searchInputRef.current?.blur();
    },
    [router],
  );

  const handleLogout = () => {
    logout();
    toast.success("از حساب خارج شدید");
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-white/10 bg-ink-950/85 backdrop-blur-md">
        <div className="container-page flex h-16 items-center gap-2 sm:gap-4">
          {!isHome ? <BackButton /> : null}
          <Link href="/" aria-label={SITE.name} className="group flex shrink-0 items-center gap-2.5">
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/20">
              <Image
                src="/rollchi-logo.webp"
                alt="لوگوی رولچی"
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            </span>
            <span className="hidden font-display text-2xl leading-none text-white transition group-hover:text-brand-300 sm:block">
              {SITE.name}
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 xl:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-2.5 py-2 text-xs font-semibold text-stone-500 transition hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="relative flex-1">
            <SearchAutocomplete
              value={searchValue}
              onChange={setSearchValue}
              onSubmit={handleSearchSubmit}
              onClose={() => setSearchOpen(false)}
              isOpen={searchOpen}
              inputRef={searchInputRef}
            />
            <div className="flex h-10 w-full items-center gap-2 rounded-xl border border-white/12 bg-white/8 px-3 transition focus-within:border-brand-400/70 focus-within:bg-white/12 focus-within:ring-4 focus-within:ring-brand-500/15">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-stone-400">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                name="q"
                autoComplete="off"
                placeholder="جستجوی توتون، کاغذ رول، فیلتر…"
                className="h-full w-full bg-transparent text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none"
                ref={searchInputRef}
                value={searchValue}
                onChange={(event) => {
                  setSearchValue(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSearchSubmit(searchValue);
                }}
              />
              <button type="button" className="sr-only">
                جستجو
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!hydrated ? (
              <div className="h-10 w-10 animate-pulse rounded-xl bg-white/10 sm:w-24" />
            ) : isAuthenticated ? (
              <UserMenu
                user={user}
                avatarSrc={avatarSrc}
                name={userName}
                onLogout={handleLogout}
              />
            ) : (
              <Link
                href="/login"
                className="hidden h-10 items-center rounded-xl bg-gradient-to-l from-brand-500 via-brand-400 to-splash-orange px-4 text-xs font-bold text-ink-950 shadow-lg shadow-brand-500/25 transition hover:brightness-110 sm:flex"
              >
                ورود به رولچی
              </Link>
            )}

            <CartLink />

            <button
              type="button"
              onClick={openQuickMenu}
              aria-label="منوی دسترسی سریع"
              aria-haspopup="dialog"
              className="flex h-10 w-10 flex-col items-center justify-center gap-[3px] rounded-xl border border-white/10 bg-white/5 text-stone-500 transition hover:border-brand-400/60 hover:bg-white/10 hover:text-white"
            >
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-magenta" />
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-yellow" />
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-cyan" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
