"use client";

import { BrandAssetsLibrary } from "@/app/t/[teamSlug]/assets/BrandAssetsLibrary";
import { useCurrentTeam } from "@/app/t/[teamSlug]/hooks";

export default function AssetsPage() {
  const team = useCurrentTeam();
  if (team == null) {
    return null;
  }
  return (
    <main className="container">
      <h1 className="text-4xl font-extrabold my-8">Brand Assets</h1>
      <p>
        Physical inventory this organisation owns, grouped by product and by
        tag.
      </p>
      <BrandAssetsLibrary />
    </main>
  );
}
