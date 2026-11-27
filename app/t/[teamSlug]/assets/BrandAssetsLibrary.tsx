"use client";

import { handleFailure } from "@/app/handleFailure";
import { useCurrentTeam, useViewerPermissions } from "@/app/t/[teamSlug]/hooks";
import { BookingDialog } from "@/app/t/[teamSlug]/assets/BookingDialog";
import { MultiSelect } from "@/components/multi-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { cn } from "@/lib/utils";
import { Cross2Icon, PlusIcon } from "@radix-ui/react-icons";
import { useMutation, useQuery } from "convex/react";
import { useRef, useState } from "react";

const NO_TEMPLATE = "none";

export function BrandAssetsLibrary() {
  const team = useCurrentTeam();
  const permissions = useViewerPermissions();
  const hasManagePermission = permissions?.has("Manage Team") ?? false;
  const assets = useQuery(
    api.users.teams.brandAssets.list,
    team == null ? "skip" : { teamId: team._id }
  );
  const tags = useQuery(
    api.users.teams.assetTags.list,
    team == null ? "skip" : { teamId: team._id }
  );
  const [activeTagIds, setActiveTagIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  if (team == null) {
    return null;
  }

  const filteredAssets = assets?.filter((asset) => {
    const matchesSearch = asset.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesTags =
      activeTagIds.size === 0 ||
      asset.tags.some((tag) => activeTagIds.has(tag._id));
    return matchesSearch && matchesTags;
  });

  function toggleTag(tagId: string) {
    setActiveTagIds((previous) => {
      const next = new Set(previous);
      if (next.has(tagId)) {
        next.delete(tagId);
      } else {
        next.add(tagId);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-8 mt-8">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <Input
          placeholder="Search by product..."
          className="max-w-xs"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {hasManagePermission && <AddAssetDialog teamId={team._id} />}
      </div>

      <TagFilterBar
        teamId={team._id}
        tags={tags ?? []}
        activeTagIds={activeTagIds}
        onToggleTag={toggleTag}
        hasManagePermission={hasManagePermission}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {filteredAssets?.map((asset) => (
          <Card key={asset._id}>
            <CardContent className="p-4">
              {/*eslint-disable-next-line @next/next/no-img-element*/}
              <img
                src={asset.thumbnailUrl ?? undefined}
                alt={asset.name}
                className="w-full aspect-square object-cover rounded-md border mb-3 bg-muted"
              />
              <div className="font-medium truncate">{asset.name}</div>
              <div className="text-sm text-muted-foreground mb-2">
                {asset.totalQuantity} owned
                {asset.templateName && ` — ${asset.templateName}`}
              </div>
              {asset.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {asset.tags.map((tag) => (
                    <Badge key={tag._id} variant="secondary">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className="p-4 pt-0 flex flex-wrap gap-2">
              <BookingDialog
                teamId={team._id}
                initialAssetIds={[asset._id]}
                trigger={<Button size="sm">Book</Button>}
              />
              {hasManagePermission && <DeleteAssetButton assetId={asset._id} />}
            </CardFooter>
          </Card>
        ))}
        {filteredAssets?.length === 0 && (
          <div className="text-muted-foreground col-span-full">
            No brand assets yet.
          </div>
        )}
      </div>
    </div>
  );
}

function TagFilterBar({
  teamId,
  tags,
  activeTagIds,
  onToggleTag,
  hasManagePermission,
}: {
  teamId: Id<"teams">;
  tags: { _id: Id<"assetTags">; name: string }[];
  activeTagIds: Set<string>;
  onToggleTag: (tagId: string) => void;
  hasManagePermission: boolean;
}) {
  const createTag = useMutation(api.users.teams.assetTags.create);
  const removeTag = useMutation(api.users.teams.assetTags.remove);
  const [newTagName, setNewTagName] = useState("");

  if (tags.length === 0 && !hasManagePermission) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b pb-4">
      {tags.map((tag) => (
        <div
          key={tag._id}
          onClick={() => onToggleTag(tag._id)}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm cursor-pointer select-none transition-colors",
            activeTagIds.has(tag._id)
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-background hover:bg-accent"
          )}
        >
          <span>{tag.name}</span>
          {hasManagePermission && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleFailure(async () => {
                  await removeTag({ tagId: tag._id });
                })();
              }}
              className="opacity-60 hover:opacity-100"
            >
              <Cross2Icon className="h-3 w-3" />
            </button>
          )}
        </div>
      ))}
      {hasManagePermission && (
        <form
          className="flex items-center gap-1"
          onSubmit={handleFailure(
            async (event: React.FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              if (newTagName.trim() === "") {
                return;
              }
              await createTag({ teamId, name: newTagName });
              setNewTagName("");
            }
          )}
        >
          <Input
            className="h-8 w-36"
            placeholder="New tag name"
            value={newTagName}
            onChange={(event) => setNewTagName(event.target.value)}
          />
          <Button type="submit" size="sm" variant="outline">
            <PlusIcon className="h-4 w-4" />
          </Button>
        </form>
      )}
    </div>
  );
}

function AddAssetDialog({ teamId }: { teamId: Id<"teams"> }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="mr-2 h-4 w-4" /> Add asset
        </Button>
      </DialogTrigger>
      <DialogContent>
        {open && <AddAssetForm teamId={teamId} onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function AddAssetForm({
  teamId,
  onDone,
}: {
  teamId: Id<"teams">;
  onDone: () => void;
}) {
  const templates = useQuery(api.users.teams.templates.list, { teamId });
  const tags = useQuery(api.users.teams.assetTags.list, { teamId });
  const generateUploadUrl = useMutation(
    api.users.teams.brandAssets.generateUploadUrl
  );
  const createAsset = useMutation(api.users.teams.brandAssets.create);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [templateId, setTemplateId] = useState<string>(NO_TEMPLATE);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tagOptions = (tags ?? []).map((tag) => ({
    value: tag._id,
    label: tag.name,
  }));

  return (
    <>
      <DialogHeader>
        <DialogTitle>Add a brand asset</DialogTitle>
        <DialogDescription>
          Manually record physical inventory this organisation owns.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="asset-name">Name</Label>
          <Input
            id="asset-name"
            placeholder="e.g. Flags"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="asset-quantity">Quantity owned</Label>
          <Input
            id="asset-quantity"
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Linked product (optional)</Label>
          <Select value={templateId} onValueChange={setTemplateId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_TEMPLATE}>
                Not linked to a template
              </SelectItem>
              {templates?.map((template) => (
                <SelectItem key={template._id} value={template._id}>
                  {template.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="asset-thumbnail">Photo (optional)</Label>
          <Input
            id="asset-thumbnail"
            type="file"
            accept="image/*"
            ref={fileInputRef}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Tags</Label>
          <MultiSelect
            options={tagOptions}
            selected={tagIds}
            onChange={setTagIds}
            placeholder="Choose tags"
          />
        </div>
      </div>
      <DialogFooter>
        <Button
          disabled={submitting || name.trim() === "" || Number(quantity) < 1}
          onClick={handleFailure(async () => {
            setSubmitting(true);
            try {
              const file = fileInputRef.current?.files?.[0];
              let thumbnailStorageId: Id<"_storage"> | undefined;
              if (file) {
                const postUrl = await generateUploadUrl({ teamId });
                const result = await fetch(postUrl, {
                  method: "POST",
                  headers: { "Content-Type": file.type },
                  body: file,
                });
                thumbnailStorageId = (await result.json()).storageId;
              }
              await createAsset({
                teamId,
                name: name.trim(),
                totalQuantity: Number(quantity),
                thumbnailStorageId,
                templateId:
                  templateId === NO_TEMPLATE
                    ? undefined
                    : (templateId as Id<"templates">),
                tagIds: tagIds as Id<"assetTags">[],
              });
              toast({ title: "Asset added." });
              onDone();
            } finally {
              setSubmitting(false);
            }
          })}
        >
          Add asset
        </Button>
      </DialogFooter>
    </>
  );
}

function DeleteAssetButton({ assetId }: { assetId: Id<"brandAssets"> }) {
  const removeAsset = useMutation(api.users.teams.brandAssets.remove);
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleFailure(async () => {
        await removeAsset({ assetId });
        toast({ title: "Asset deleted." });
      })}
    >
      Delete
    </Button>
  );
}
