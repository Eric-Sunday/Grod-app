import React from "react";
import Link from "next/link";
import { GrodLogo } from "../grod/GrodLogo";
import { Badge } from "../ui/Badge";

export function Header() {
  return (
    <header
      role="banner"
      className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-8 md:px-12 bg-[var(--surface-page)]/85 backdrop-blur-xl border-b border-[var(--border-subtle)] transition-colors duration-200"
    >
      <Link
        href="/"
        aria-label="Grod - Home"
        className="rounded-[var(--radius-md)] focus-visible:outline-2 focus-visible:outline-[var(--clr-brand-500)] focus-visible:outline-offset-4"
      >
        <GrodLogo size="sm" showTagline={false} />
      </Link>

      <nav aria-label="System status" className="flex items-center gap-3">
        <Badge variant="brand" size="sm" dot>
          AI Health Beta
        </Badge>
      </nav>
    </header>
  );
}