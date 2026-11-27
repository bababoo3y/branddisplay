"use client";

import { handleFailure } from "@/app/handleFailure";
import { useCurrentTeam, useViewerPermissions } from "@/app/t/[teamSlug]/hooks";
import { BookingDialog } from "@/app/t/[teamSlug]/assets/BookingDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";

export function ProjectsList() {
  const team = useCurrentTeam();
  const permissions = useViewerPermissions();
  const hasManagePermission = permissions?.has("Manage Team") ?? false;
  const projects = useQuery(
    api.users.teams.projects.list,
    team == null ? "skip" : { teamId: team._id }
  );

  if (team == null) {
    return null;
  }

  return (
    <div className="flex flex-col gap-8 mt-8">
      <div>
        <BookingDialog
          teamId={team._id}
          trigger={<Button>New booking</Button>}
        />
      </div>
      <div className="flex flex-col gap-4">
        {projects?.map((project) => (
          <Card key={project._id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-4">
                <span>{project.name}</span>
                <span className="text-sm font-normal text-muted-foreground">
                  {project.startDate} to {project.endDate}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="text-sm text-muted-foreground">
                {project.location} — {project.contactName} (
                {project.contactPhone})
              </div>
              <div className="flex flex-col gap-1">
                {project.assets.map((line) => (
                  <div
                    key={line.projectAssetId}
                    className="flex items-center justify-between text-sm border rounded-md px-3 py-2"
                  >
                    <span>
                      {line.quantity}x {line.assetName}
                    </span>
                    <RemoveLineButton projectAssetId={line.projectAssetId} />
                  </div>
                ))}
                {project.assets.length === 0 && (
                  <div className="text-sm text-muted-foreground">
                    No assets booked to this project yet.
                  </div>
                )}
              </div>
              {hasManagePermission && (
                <DeleteProjectButton projectId={project._id} />
              )}
            </CardContent>
          </Card>
        ))}
        {projects?.length === 0 && (
          <div className="text-muted-foreground">
            No projects yet. Start a new booking to create one.
          </div>
        )}
      </div>
    </div>
  );
}

function RemoveLineButton({
  projectAssetId,
}: {
  projectAssetId: Id<"projectAssets">;
}) {
  const removeAssetFromProject = useMutation(
    api.users.teams.projects.removeAssetFromProject
  );
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleFailure(async () => {
        await removeAssetFromProject({ projectAssetId });
      })}
    >
      Remove
    </Button>
  );
}

function DeleteProjectButton({ projectId }: { projectId: Id<"projects"> }) {
  const removeProject = useMutation(api.users.teams.projects.remove);
  return (
    <Button
      variant="outline"
      size="sm"
      className="w-fit"
      onClick={handleFailure(async () => {
        await removeProject({ projectId });
        toast({ title: "Project deleted." });
      })}
    >
      Delete project
    </Button>
  );
}
