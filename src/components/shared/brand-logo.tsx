import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "auto" | "light" | "dark" | "icon";
  className?: string;
}

export function BrandLogo({ variant = "auto", className }: BrandLogoProps) {
  if (variant === "icon") {
    return (
      <img
        src="/brand/clientora-icon.svg"
        alt="CLIENTORA"
        width={40}
        height={40}
        className={cn("h-9 w-9 shrink-0 select-none", className)}
      />
    );
  }

  if (variant === "dark") {
    return (
      <img
        src="/brand/clientora-logo-horizontal-dark.svg"
        alt="CLIENTORA — Manage Clients. Grow Business."
        width={214}
        height={51}
        className={cn("h-10 w-auto shrink-0 select-none", className)}
      />
    );
  }

  if (variant === "light") {
    return (
      <img
        src="/brand/clientora-logo-horizontal.svg"
        alt="CLIENTORA — Manage Clients. Grow Business."
        width={214}
        height={51}
        className={cn("h-10 w-auto shrink-0 select-none", className)}
      />
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      <img
        src="/brand/clientora-logo-horizontal.svg"
        alt="CLIENTORA — Manage Clients. Grow Business."
        width={214}
        height={51}
        className="h-10 w-auto select-none dark:hidden"
      />
      <img
        src="/brand/clientora-logo-horizontal-dark.svg"
        alt="CLIENTORA — Manage Clients. Grow Business."
        width={214}
        height={51}
        className="hidden h-10 w-auto select-none dark:block"
      />
    </span>
  );
}
