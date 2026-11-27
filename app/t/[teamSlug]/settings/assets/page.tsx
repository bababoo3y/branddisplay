"use client";

import { handleFailure } from "@/app/handleFailure";
import { useCurrentTeam } from "@/app/t/[teamSlug]/hooks";
import { SettingsMenuButton } from "@/app/t/[teamSlug]/settings/SettingsMenuButton";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/use-toast";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";

export default function AssetApprovalsSettingsPage() {
  const team = useCurrentTeam();
  const pending = useQuery(
    api.users.teams.brandAssets.listPending,
    team == null ? "skip" : { teamId: team._id }
  );

  if (team == null) {
    return null;
  }

  return (
    <>
      <div className="flex items-center mt-8">
        <SettingsMenuButton />
        <h1 className="text-4xl font-extrabold">Brand Asset Approvals</h1>
      </div>
      <p className="text-muted-foreground mb-4">
        Orders placed through this portal show up here before they{"'"}re
        added to the team{"'"}s brand asset inventory.
      </p>
      <Table>
        <TableBody>
          {pending?.map((asset) => (
            <TableRow key={asset._id}>
              <TableCell>
                {asset.thumbnailUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.thumbnailUrl}
                    alt={asset.name}
                    className="w-12 h-12 object-cover rounded-md border"
                  />
                )}
              </TableCell>
              <TableCell>
                <div className="font-medium">{asset.name}</div>
                <div className="text-muted-foreground text-sm">
                  Qty {asset.totalQuantity}
                </div>
              </TableCell>
              <TableCell>
                <div>{asset.requestedBy ?? "Unknown"}</div>
                {asset.requestedByPhone && (
                  <div className="text-muted-foreground text-sm">
                    {asset.requestedByPhone}
                  </div>
                )}
              </TableCell>
              <TableCell>
                {new Date(asset._creationTime).toLocaleString()}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <ApproveButton assetId={asset._id} />
                  <RejectButton assetId={asset._id} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {pending?.length === 0 && (
        <div className="text-muted-foreground text-sm">
          No brand assets are waiting for approval.
        </div>
      )}
    </>
  );
}

function ApproveButton({ assetId }: { assetId: Id<"brandAssets"> }) {
  const approve = useMutation(api.users.teams.brandAssets.approve);
  return (
    <Button
      size="sm"
      onClick={handleFailure(async () => {
        await approve({ assetId });
        toast({ title: "Asset approved." });
      })}
    >
      Approve
    </Button>
  );
}

function RejectButton({ assetId }: { assetId: Id<"brandAssets"> }) {
  const reject = useMutation(api.users.teams.brandAssets.reject);
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleFailure(async () => {
        await reject({ assetId });
        toast({ title: "Request rejected." });
      })}
    >
      Reject
    </Button>
  );
}
