import { v } from "convex/values";
import { mutation, query } from "../../functions";
import { viewerHasPermission, viewerWithPermissionX } from "../../permissions";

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
    const tags = await ctx.table("teams").getX(teamId).edge("assetTags");
    return tags.map((tag) => ({ _id: tag._id, name: tag.name }));
  },
});

export const create = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.string(),
  },
  handler: async (ctx, { teamId, name }) => {
    await viewerWithPermissionX(ctx, teamId, "Manage Team");
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      throw new Error("Tag name must not be empty");
    }
    const existing = await ctx.table("teams").getX(teamId).edge("assetTags");
    if (
      existing.some((tag) => tag.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      throw new Error("A tag with this name already exists");
    }
    return await ctx.table("assetTags").insert({ teamId, name: trimmed });
  },
});

export const remove = mutation({
  args: {
    tagId: v.id("assetTags"),
  },
  handler: async (ctx, { tagId }) => {
    const tag = await ctx.table("assetTags").getX(tagId);
    await viewerWithPermissionX(ctx, tag.teamId, "Manage Team");
    await tag.delete();
  },
});
