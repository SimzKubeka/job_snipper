import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import { SignOutButton } from "@/components/auth/SignOutButton";

type AppNavbarProps = {
  activePath: "dashboard" | "find-jobs" | "profile";
};

const navItems = [
  { href: "/dashboard", label: "Dashboard", value: "dashboard" },
  { href: "/find-jobs", label: "Find Jobs", value: "find-jobs" },
  { href: "/profile", label: "Profile", value: "profile" },
] as const;

export function AppNavbar({ activePath }: AppNavbarProps): ReactElement {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
        <Link href="/dashboard" aria-label="JobPilot dashboard">
          <Image
            src="/logo.png"
            alt=""
            width={496}
            height={168}
            className="h-auto w-[106px]"
            priority
          />
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={item.value === activePath ? "text-accent" : "text-text-dark hover:text-accent"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <SignOutButton />
      </div>
    </header>
  );
}
