"use client";

import { ProjectsList } from "@/app/t/[teamSlug]/ProjectsList";
import { useCurrentTeam } from "@/app/t/[teamSlug]/hooks";

export default function Home() {
  const team = useCurrentTeam();
  if (team == null) {
    return null;
  }
  return (
    <main className="container">
      <h1 className="text-4xl font-extrabold my-8">
        {team.name}
        {"'"}s Projects
      </h1>
      <p>Events and jobs that brand assets get booked to.</p>
      <ProjectsList />
    </main>
  );
}
