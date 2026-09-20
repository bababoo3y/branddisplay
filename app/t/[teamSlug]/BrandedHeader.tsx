"use client";

import { useCurrentTeam } from "@/app/t/[teamSlug]/hooks";
import { StickyHeader } from "@/components/layout/sticky-header";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { ReactNode } from "react";

export function BrandedHeader({ children }: { children: ReactNode }) {
  const team = useCurrentTeam();
  const brand = useQuery(
    api.users.teams.brand.get,
    team == null ? "skip" : { teamId: team._id }
  );

  return (
    <StickyHeader
      className="px-4 py-2 flex flex-col gap-2"
      style={
        brand?.brandColor ? { backgroundColor: brand.brandColor } : undefined
      }
    >
      {brand?.logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={brand.logoUrl}
          alt="Organisation logo"
          className="h-8 w-auto self-start object-contain"
        />
      )}
      {children}
    </StickyHeader>
  );
}
