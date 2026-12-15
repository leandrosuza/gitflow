"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export function PageTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [phase, setPhase] = useState<"initial" | "route" | "idle">("initial");

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setPhase("route");
  }

  useEffect(() => {
    if (phase === "idle") return;
    const delay = phase === "initial" ? 50 : 20;
    const timer = setTimeout(() => setPhase("idle"), delay);
    return () => clearTimeout(timer);
  }, [pathname, phase]);

  return (
    <div
      className={cn(
        "transition-all duration-500 ease-out",
        phase === "initial"
          ? "translate-y-4 opacity-0"
          : phase === "route"
            ? "translate-y-2 opacity-0"
            : "translate-y-0 opacity-100",
        className,
      )}
    >
      {children}
    </div>
  );
}
