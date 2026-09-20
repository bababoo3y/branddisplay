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
    const folders = await ctx.table("teams").getX(teamId).edge("templateFolders");
    return await Promise.all(
      folders.map(async (folder) => ({
        _id: folder._id,
        name: folder.name,
        templateCount: (await folder.edge("templates")).length,
      }))
    );
  },
});

export const create = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.string(),
  },
  handler: async (ctx, { teamId, name }) => {
    await viewerWithPermissionX(ctx, teamId, "Manage Team");
    if (name.trim().length === 0) {
      throw new Error("Folder name must not be empty");
    }
    await ctx.table("templateFolders").insert({ teamId, name: name.trim() });
  },
});

export const remove = mutation({
  args: {
    folderId: v.id("templateFolders"),
  },
  handler: async (ctx, { folderId }) => {
    const folder = await ctx.table("templateFolders").getX(folderId);
    await viewerWithPermissionX(ctx, folder.teamId, "Manage Team");
    const templates = await folder.edge("templates");
    for (const template of templates) {
      await ctx.table("templates").getX(template._id).patch({ folderId: undefined });
    }
    await folder.delete();
  },
});

export const setTemplateFolder = mutation({
  args: {
    templateId: v.id("templates"),
    folderId: v.optional(v.id("templateFolders")),
  },
  handler: async (ctx, { templateId, folderId }) => {
    const template = await ctx.table("templates").getX(templateId);
    await viewerWithPermissionX(ctx, template.teamId, "Manage Team");
    if (folderId !== undefined) {
      const folder = await ctx.table("templateFolders").getX(folderId);
      if (folder.teamId !== template.teamId) {
        throw new Error("Folder does not belong to this template's team");
      }
    }
    await template.patch({ folderId });
  },
});
