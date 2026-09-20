"use client";

import { handleFailure } from "@/app/handleFailure";
import { useCurrentTeam, useViewerPermissions } from "@/app/t/[teamSlug]/hooks";
import { SettingsMenuButton } from "@/app/t/[teamSlug]/settings/SettingsMenuButton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";

export default function BrandSettingsPage() {
  const team = useCurrentTeam();
  const permissions = useViewerPermissions();
  const brand = useQuery(
    api.users.teams.brand.get,
    team == null ? "skip" : { teamId: team._id }
  );
  const generateLogoUploadUrl = useMutation(
    api.users.teams.brand.generateLogoUploadUrl
  );
  const setBrand = useMutation(api.users.teams.brand.set);
  const [color, setColor] = useState("#000000");
  const [submitting, setSubmitting] = useState(false);
  const hasManagePermission = permissions?.has("Manage Team") ?? false;

  useEffect(() => {
    if (brand?.brandColor) {
      setColor(brand.brandColor);
    }
  }, [brand?.brandColor]);

  if (team == null) {
    return null;
  }

  return (
    <>
      <div className="flex items-center mt-8">
        <SettingsMenuButton />
        <h1 className="text-4xl font-extrabold">Brand identity</h1>
      </div>
      <Card disabled={!hasManagePermission}>
        <CardHeader>
          <CardTitle>Logo and colours</CardTitle>
          <CardDescription>
            Your logo appears top-left on every page, and the banner uses
            your corporate colour.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 max-w-md">
          {brand?.logoUrl && (
            <div className="flex flex-col gap-1.5">
              <Label>Current logo</Label>
              {/*eslint-disable-next-line @next/next/no-img-element*/}
              <img
                src={brand.logoUrl}
                alt="Organisation logo"
                className="h-12 w-auto bg-white rounded p-1 border"
              />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="logo">Upload new logo</Label>
            <Input
              id="logo"
              type="file"
              accept="image/*"
              disabled={!hasManagePermission}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="brandColor">Banner colour</Label>
            <div className="flex items-center gap-2">
              <input
                id="brandColor"
                type="color"
                disabled={!hasManagePermission}
                value={color}
                onChange={(event) => setColor(event.target.value)}
                className="h-9 w-12 rounded border"
              />
              <Input
                disabled={!hasManagePermission}
                value={color}
                onChange={(event) => setColor(event.target.value)}
                className="w-32"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            disabled={!hasManagePermission || submitting}
            onClick={handleFailure(async () => {
              setSubmitting(true);
              try {
                const logoFile = (
                  document.getElementById("logo") as HTMLInputElement
                ).files?.[0];
                let logoStorageId: Id<"_storage"> | undefined;
                if (logoFile) {
                  const postUrl = await generateLogoUploadUrl({
                    teamId: team._id,
                  });
                  const result = await fetch(postUrl, {
                    method: "POST",
                    headers: { "Content-Type": logoFile.type },
                    body: logoFile,
                  });
                  logoStorageId = (await result.json()).storageId;
                }
                await setBrand({
                  teamId: team._id,
                  logoStorageId,
                  brandColor: color,
                });
                toast({ title: "Brand identity saved." });
              } finally {
                setSubmitting(false);
              }
            })}
          >
            Save
          </Button>
        </CardFooter>
      </Card>
    </>
  );
}
