import { v } from "convex/values";
import { mutation, query } from "../../functions";
import { viewerHasPermission, viewerWithPermissionX } from "../../permissions";

export const get = query({
  args: {
    teamId: v.id("teams"),
  },
  handler: async (ctx, { teamId }) => {
    if (
      ctx.viewer === null ||
      !(await viewerHasPermission(ctx, teamId, "Contribute"))
    ) {
      return null;
    }
    const team = await ctx.table("teams").getX(teamId);
    return {
      logoUrl:
        team.logoStorageId === undefined
          ? null
          : await ctx.storage.getUrl(team.logoStorageId),
      brandColor: team.brandColor ?? null,
    };
  },
});

export const generateLogoUploadUrl = mutation({
  args: {
    teamId: v.id("teams"),
  },
  handler: async (ctx, { teamId }) => {
    await viewerWithPermissionX(ctx, teamId, "Manage Team");
    return await ctx.storage.generateUploadUrl();
  },
});

export const set = mutation({
  args: {
    teamId: v.id("teams"),
    logoStorageId: v.optional(v.id("_storage")),
    brandColor: v.optional(v.string()),
  },
  handler: async (ctx, { teamId, logoStorageId, brandColor }) => {
    await viewerWithPermissionX(ctx, teamId, "Manage Team");
    await ctx
      .table("teams")
      .getX(teamId)
      .patch({
        ...(logoStorageId === undefined ? {} : { logoStorageId }),
        brandColor,
      });
  },
});
