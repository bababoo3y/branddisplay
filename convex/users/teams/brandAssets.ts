import { ConvexError, v } from "convex/values";
import { mutation, query } from "../../functions";
import { viewerHasPermission, viewerWithPermissionX } from "../../permissions";

export const generateUploadUrl = mutation({
  args: {
    teamId: v.id("teams"),
  },
  handler: async (ctx, { teamId }) => {
    await viewerWithPermissionX(ctx, teamId, "Manage Team");
    return await ctx.storage.generateUploadUrl();
  },
});

export const list = query({
  args: {
    teamId: v.id("teams"),
  },
  handler: async (ctx, { teamId }) => {
    if (
      ctx.viewer === null ||
      !(await viewerHasPermission(ctx, teamId, "Contribute"))
    ) {
      return [];
    }
    const assets = (
      await ctx.table("teams").getX(teamId).edge("brandAssets")
    ).filter((asset) => asset.status === "approved");
    return await Promise.all(
      assets
        .slice()
        .reverse()
        .map(async (asset) => {
          const tags = await asset.edge("tags");
          const template =
            asset.templateId === undefined ? null : await asset.edge("template");
          return {
            _id: asset._id,
            name: asset.name,
            totalQuantity: asset.totalQuantity,
            thumbnailUrl:
              asset.thumbnailStorageId === undefined
                ? null
                : await ctx.storage.getUrl(asset.thumbnailStorageId),
            templateName: template?.name ?? null,
            tags: tags.map((tag) => ({ _id: tag._id, name: tag.name })),
          };
        })
    );
  },
});

export const listPending = query({
  args: {
    teamId: v.id("teams"),
  },
  handler: async (ctx, { teamId }) => {
    if (
      ctx.viewer === null ||
      !(await viewerHasPermission(ctx, teamId, "Manage Team"))
    ) {
      return [];
    }
    const assets = (
      await ctx.table("teams").getX(teamId).edge("brandAssets")
    ).filter((asset) => asset.status === "pending");
    return await Promise.all(
      assets
        .slice()
        .reverse()
        .map(async (asset) => {
          const order = asset.sourceOrderId === undefined ? null : await asset.edge("order");
          const member = order === null ? null : await order.edge("member");
          const user = member === null ? null : await member.edge("user");
          return {
            _id: asset._id,
            _creationTime: asset._creationTime,
            name: asset.name,
            totalQuantity: asset.totalQuantity,
            thumbnailUrl:
              asset.thumbnailStorageId === undefined
                ? null
                : await ctx.storage.getUrl(asset.thumbnailStorageId),
            requestedBy: user?.fullName ?? null,
            requestedByPhone: order?.contactPhone ?? null,
          };
        })
    );
  },
});

export const create = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.string(),
    totalQuantity: v.number(),
    thumbnailStorageId: v.optional(v.id("_storage")),
    templateId: v.optional(v.id("templates")),
    tagIds: v.array(v.id("assetTags")),
  },
  handler: async (
    ctx,
    { teamId, name, totalQuantity, thumbnailStorageId, templateId, tagIds }
  ) => {
    await viewerWithPermissionX(ctx, teamId, "Manage Team");
    if (name.trim().length === 0) {
      throw new Error("Asset name must not be empty");
    }
    if (!Number.isInteger(totalQuantity) || totalQuantity < 1) {
      throw new Error("Quantity must be a whole number of at least 1");
    }
    if (templateId !== undefined) {
      const template = await ctx.table("templates").getX(templateId);
      if (template.teamId !== teamId) {
        throw new Error("Template does not belong to this team");
      }
    }
    for (const tagId of tagIds) {
      const tag = await ctx.table("assetTags").getX(tagId);
      if (tag.teamId !== teamId) {
        throw new Error("Tag does not belong to this team");
      }
    }
    const assetId = await ctx.table("brandAssets").insert({
      teamId,
      name: name.trim(),
      totalQuantity,
      status: "approved",
      thumbnailStorageId,
      templateId,
    });
    if (tagIds.length > 0) {
      await ctx.table("brandAssets").getX(assetId).patch({
        tags: { add: tagIds },
      });
    }
  },
});

export const approve = mutation({
  args: {
    assetId: v.id("brandAssets"),
  },
  handler: async (ctx, { assetId }) => {
    const pending = await ctx.table("brandAssets").getX(assetId);
    await viewerWithPermissionX(ctx, pending.teamId, "Manage Team");
    if (pending.status !== "pending") {
      throw new Error("Asset is not pending approval");
    }
    if (pending.templateId !== undefined) {
      const siblings = await ctx.table("teams").getX(pending.teamId).edge("brandAssets");
      const existing = siblings.find(
        (asset) =>
          asset._id !== pending._id &&
          asset.status === "approved" &&
          asset.templateId === pending.templateId
      );
      if (existing !== undefined) {
        await ctx.table("brandAssets").getX(existing._id).patch({
          totalQuantity: existing.totalQuantity + pending.totalQuantity,
        });
        await pending.delete();
        return;
      }
    }
    await pending.patch({ status: "approved" });
  },
});

export const reject = mutation({
  args: {
    assetId: v.id("brandAssets"),
  },
  handler: async (ctx, { assetId }) => {
    const pending = await ctx.table("brandAssets").getX(assetId);
    await viewerWithPermissionX(ctx, pending.teamId, "Manage Team");
    if (pending.status !== "pending") {
      throw new Error("Asset is not pending approval");
    }
    await pending.delete();
  },
});

export const setTag = mutation({
  args: {
    assetId: v.id("brandAssets"),
    tagId: v.id("assetTags"),
    hasTag: v.boolean(),
  },
  handler: async (ctx, { assetId, tagId, hasTag }) => {
    const asset = await ctx.table("brandAssets").getX(assetId);
    await viewerWithPermissionX(ctx, asset.teamId, "Manage Team");
    const tag = await ctx.table("assetTags").getX(tagId);
    if (tag.teamId !== asset.teamId) {
      throw new Error("Tag does not belong to this team");
    }
    await asset.patch({
      tags: hasTag ? { add: [tagId] } : { remove: [tagId] },
    });
  },
});

export const remove = mutation({
  args: {
    assetId: v.id("brandAssets"),
  },
  handler: async (ctx, { assetId }) => {
    const asset = await ctx.table("brandAssets").getX(assetId);
    await viewerWithPermissionX(ctx, asset.teamId, "Manage Team");
    const bookings = await asset.edge("projectAssets");
    const today = new Date().toISOString().slice(0, 10);
    for (const booking of bookings) {
      const project = await booking.edge("project");
      if (project.endDate >= today) {
        throw new ConvexError(
          `Cannot delete "${asset.name}" while it has a booking for "${project.name}".`
        );
      }
    }
    for (const booking of bookings) {
      await ctx.table("projectAssets").getX(booking._id).delete();
    }
    await asset.delete();
  },
});
