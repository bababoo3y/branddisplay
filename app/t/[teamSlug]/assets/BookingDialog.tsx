"use client";

import { handleFailure } from "@/app/handleFailure";
import { MultiSelect } from "@/components/multi-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DateRangePicker, IsoDateRange } from "@/components/ui/date-range-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { ReactNode, useState } from "react";

const NEW_PROJECT = "new-project";

export function BookingDialog({
  teamId,
  trigger,
  initialAssetIds = [],
}: {
  teamId: Id<"teams">;
  trigger: ReactNode;
  initialAssetIds?: Id<"brandAssets">[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg">
        {open && (
          <BookingForm
            teamId={teamId}
            initialAssetIds={initialAssetIds}
            onDone={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BookingForm({
  teamId,
  initialAssetIds,
  onDone,
}: {
  teamId: Id<"teams">;
  initialAssetIds: Id<"brandAssets">[];
  onDone: () => void;
}) {
  const assets = useQuery(api.users.teams.brandAssets.list, { teamId });
  const projects = useQuery(api.users.teams.projects.list, { teamId });
  const bookAssets = useMutation(api.users.teams.projects.bookAssets);

  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(
    initialAssetIds
  );
  const [quantities, setQuantities] = useState<Record<string, string>>(
    Object.fromEntries(initialAssetIds.map((id) => [id, "1"]))
  );
  const [projectChoice, setProjectChoice] = useState<string>(NEW_PROJECT);
  const [name, setName] = useState("");
  const [dateRange, setDateRange] = useState<IsoDateRange>(null);
  const [location, setLocation] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const assetOptions = (assets ?? []).map((asset) => ({
    value: asset._id,
    label: `${asset.name} (${asset.totalQuantity} owned)`,
  }));

  function handleAssetSelectionChange(values: string[]) {
    setSelectedAssetIds(values);
    setQuantities((previous) => {
      const next: Record<string, string> = {};
      for (const value of values) {
        next[value] = previous[value] ?? "1";
      }
      return next;
    });
  }

  const isNewProject = projectChoice === NEW_PROJECT;
  const canSubmit =
    selectedAssetIds.length > 0 &&
    selectedAssetIds.every((id) => Number(quantities[id]) >= 1) &&
    (isNewProject
      ? name.trim() !== "" &&
        dateRange !== null &&
        location.trim() !== "" &&
        contactName.trim() !== "" &&
        contactPhone.trim() !== ""
      : true);

  return (
    <>
      <DialogHeader>
        <DialogTitle>Book brand assets</DialogTitle>
        <DialogDescription>
          Select assets and quantities, then assign them to a project.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4 max-h-[65vh] overflow-y-auto pr-1">
        <div className="flex flex-col gap-1.5">
          <Label>Assets</Label>
          <MultiSelect
            options={assetOptions}
            selected={selectedAssetIds}
            onChange={handleAssetSelectionChange}
            placeholder="Choose assets to book"
          />
        </div>
        {selectedAssetIds.length > 0 && (
          <div className="flex flex-col gap-2">
            {selectedAssetIds.map((id) => {
              const asset = assets?.find((a) => a._id === id);
              return (
                <div key={id} className="flex items-center gap-2">
                  <span className="text-sm flex-grow truncate">
                    {asset?.name ?? id}
                  </span>
                  <Input
                    type="number"
                    min={1}
                    className="w-20"
                    value={quantities[id] ?? "1"}
                    onChange={(event) =>
                      setQuantities((previous) => ({
                        ...previous,
                        [id]: event.target.value,
                      }))
                    }
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label>Project</Label>
          <Select value={projectChoice} onValueChange={setProjectChoice}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NEW_PROJECT}>+ New project</SelectItem>
              {projects?.map((project) => (
                <SelectItem key={project._id} value={project._id}>
                  {project.name} ({project.startDate} to {project.endDate})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isNewProject && (
          <>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-name">Project name</Label>
              <Input
                id="project-name"
                placeholder="e.g. Auckland Golf Day"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Dates required</Label>
              <DateRangePicker value={dateRange} onChange={setDateRange} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-location">Location</Label>
              <Input
                id="project-location"
                placeholder="e.g. Remuera Golf Club"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-contact-name">Contact name</Label>
              <Input
                id="project-contact-name"
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-contact-phone">Contact phone</Label>
              <Input
                id="project-contact-phone"
                value={contactPhone}
                onChange={(event) => setContactPhone(event.target.value)}
                placeholder="e.g. 021 234 5678"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-contact-email">
                Contact email (optional)
              </Label>
              <Input
                id="project-contact-email"
                type="email"
                value={contactEmail}
                onChange={(event) => setContactEmail(event.target.value)}
              />
            </div>
          </>
        )}
      </div>
      <DialogFooter>
        <Button
          disabled={!canSubmit || submitting}
          onClick={handleFailure(async () => {
            setSubmitting(true);
            try {
              await bookAssets({
                teamId,
                projectId: isNewProject
                  ? undefined
                  : (projectChoice as Id<"projects">),
                name: isNewProject ? name.trim() : undefined,
                startDate: isNewProject ? dateRange?.from : undefined,
                endDate: isNewProject ? dateRange?.to : undefined,
                location: isNewProject ? location.trim() : undefined,
                contactName: isNewProject ? contactName.trim() : undefined,
                contactPhone: isNewProject ? contactPhone.trim() : undefined,
                contactEmail:
                  isNewProject && contactEmail.trim() !== ""
                    ? contactEmail.trim()
                    : undefined,
                lines: selectedAssetIds.map((id) => ({
                  assetId: id as Id<"brandAssets">,
                  quantity: Number(quantities[id]),
                })),
              });
              toast({ title: "Assets booked." });
              onDone();
            } finally {
              setSubmitting(false);
            }
          })}
        >
          Book assets
        </Button>
      </DialogFooter>
    </>
  );
}
