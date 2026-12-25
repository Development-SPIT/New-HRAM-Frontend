"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { marketingFontVars } from "./fonts";
import "./marketing.css";

/**
 * Public site header — Pricing, Sign in, Sign up.
 *
 * variant="overlay" → sits over a dark hero (transparent, white logo)
 *                     and turns solid once the page scrolls.
 * variant="solid"   → always solid; used on sign-in / sign-up / pricing pages.
 */
export const PRICING_HREF = "/sign-up?pricing=true";

type Variant = "overlay" | "solid";
type NavKey = "pricing" | "signin" | "signup" | null;

function useActiveKey(): NavKey {
  const pathname = usePathname();
  const params = useSearchParams();
  if (pathname === "/sign-up") return params?.get("pricing") === "true" ? "pricing" : "signup";
  if (pathname === "/sign-in" || pathname === "/forgot-password") return "signin";
  if (pathname === "/contact-sales") return "pricing";
  return null;
}

function HeaderInner({ variant }: { variant: Variant }) {
  const active = useActiveKey();
  const pathname = usePathname();
  const params = useSearchParams();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname, params]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onDark = variant === "overlay" && !scrolled && !open;

  const navLinks: { key: NavKey; label: string; href: string }[] = [
    { key: "pricing", label: "Pricing", href: PRICING_HREF },
  ];

  return (
    <header
      className={[
        "na-header",
        marketingFontVars,
        variant === "overlay" ? "na-header--overlay" : "na-header--solid",
        onDark ? "is-dark" : "is-light",
        scrolled ? "is-scrolled" : "",
      ].join(" ")}
    >
      <div className="na-header__inner">
        <Link href="/sign-in" className="na-header__brand" aria-label="Norbik HRMS — sign in">
          <img src="/Norbik-hrms-logo-Light.png" alt="" className="na-logo na-logo--light" />
          <img src="/Norbik-hrms-logo-Dark.png" alt="" className="na-logo na-logo--dark" />
        </Link>

        <nav className="na-header__nav" aria-label="Main">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`na-navlink ${active === item.key ? "is-active" : ""}`}
              aria-current={active === item.key ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="na-header__actions">
          <Link
            href="/sign-in"
            className={`na-btn na-btn--ghost ${active === "signin" ? "is-active" : ""}`}
            aria-current={active === "signin" ? "page" : undefined}
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="na-btn na-btn--primary"
            aria-current={active === "signup" ? "page" : undefined}
          >
            Sign up
            <ArrowRight aria-hidden />
          </Link>
        </div>

        <button
          type="button"
          className="na-header__toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="na-mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>

      <div id="na-mobile-nav" className={`na-mobile ${open ? "is-open" : ""}`}>
        {navLinks.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`na-mobile__link ${active === item.key ? "is-active" : ""}`}
            onClick={() => setOpen(false)}
          >
            {item.label}
            <ArrowRight aria-hidden />
          </Link>
        ))}
        <div className="na-mobile__actions">
          <Link href="/sign-in" className="na-btn na-btn--outline" onClick={() => setOpen(false)}>
            Sign in
          </Link>
          <Link href="/sign-up" className="na-btn na-btn--primary" onClick={() => setOpen(false)}>
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function SiteHeader({ variant = "solid" }: { variant?: Variant }) {
  // useSearchParams needs a Suspense boundary in the App Router.
  return (
    <Suspense fallback={<div className="na-header-placeholder" />}>
      <HeaderInner variant={variant} />
    </Suspense>
  );
}
