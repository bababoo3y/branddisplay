import { ConvexError, v } from "convex/values";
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
    const projects = await ctx.table("teams").getX(teamId).edge("projects");
    const sorted = projects
      .slice()
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    return await Promise.all(
      sorted.map(async (project) => {
        const lines = await project.edge("projectAssets");
        const member = await project.edge("member");
        const user = await member.edge("user");
        return {
          _id: project._id,
          name: project.name,
          startDate: project.startDate,
          endDate: project.endDate,
          location: project.location,
          contactName: project.contactName,
          contactPhone: project.contactPhone,
          contactEmail: project.contactEmail ?? null,
          createdBy: user.fullName,
          assets: await Promise.all(
            lines.map(async (line) => {
              const asset = await line.edge("asset");
              return {
                projectAssetId: line._id,
                assetId: asset._id,
                assetName: asset.name,
                quantity: line.quantity,
              };
            })
          ),
        };
      })
    );
  },
});

export const bookAssets = mutation({
  args: {
    teamId: v.id("teams"),
    projectId: v.optional(v.id("projects")),
    name: v.optional(v.string()),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
    location: v.optional(v.string()),
    contactName: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    lines: v.array(
      v.object({
        assetId: v.id("brandAssets"),
        quantity: v.number(),
      })
    ),
  },
  handler: async (
    ctx,
    {
      teamId,
      projectId,
      name,
      startDate,
      endDate,
      location,
      contactName,
      contactPhone,
      contactEmail,
      lines,
    }
  ) => {
    const member = await viewerWithPermissionX(ctx, teamId, "Contribute");
    if (lines.length === 0) {
      throw new Error("Select at least one asset to book");
    }
    for (const line of lines) {
      if (!Number.isInteger(line.quantity) || line.quantity < 1) {
        throw new Error("Quantity must be a whole number of at least 1");
      }
    }

    let project;
    if (projectId !== undefined) {
      project = await ctx.table("projects").getX(projectId);
      if (project.teamId !== teamId) {
        throw new Error("Project does not belong to this team");
      }
    } else {
      if (
        !name ||
        !startDate ||
        !endDate ||
        !location ||
        !contactName ||
        !contactPhone
      ) {
        throw new Error("Missing required project details");
      }
      if (startDate > endDate) {
        throw new Error("Start date must be before the end date");
      }
      const newProjectId = await ctx.table("projects").insert({
        teamId,
        memberId: member._id,
        name: name.trim(),
        startDate,
        endDate,
        location: location.trim(),
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail?.trim() || undefined,
      });
      project = await ctx.table("projects").getX(newProjectId);
    }

    for (const line of lines) {
      const asset = await ctx.table("brandAssets").getX(line.assetId);
      if (asset.teamId !== teamId || asset.status !== "approved") {
        throw new Error("Asset is not available for this team");
      }
      const existingBookings = await asset.edge("projectAssets");
      let bookedElsewhere = 0;
      let existingLineForThisProject: (typeof existingBookings)[number] | null =
        null;
      for (const booking of existingBookings) {
        const bookingProject = await booking.edge("project");
        if (bookingProject._id === project._id) {
          existingLineForThisProject = booking;
          continue;
        }
        const overlaps =
          bookingProject.startDate <= project.endDate &&
          bookingProject.endDate >= project.startDate;
        if (overlaps) {
          bookedElsewhere += booking.quantity;
        }
      }
      const available = asset.totalQuantity - bookedElsewhere;
      if (line.quantity > available) {
        throw new ConvexError(
          `Only ${Math.max(available, 0)} of ${asset.totalQuantity} "${
            asset.name
          }" available for ${project.startDate} to ${project.endDate}.`
        );
      }
      if (existingLineForThisProject !== null) {
        await ctx
          .table("projectAssets")
          .getX(existingLineForThisProject._id)
          .patch({ quantity: line.quantity });
      } else {
        await ctx.table("projectAssets").insert({
          projectId: project._id,
          assetId: line.assetId,
          quantity: line.quantity,
        });
      }
    }

    return project._id;
  },
});

export const removeAssetFromProject = mutation({
  args: {
    projectAssetId: v.id("projectAssets"),
  },
  handler: async (ctx, { projectAssetId }) => {
    const line = await ctx.table("projectAssets").getX(projectAssetId);
    const project = await line.edge("project");
    await viewerWithPermissionX(ctx, project.teamId, "Contribute");
    await line.delete();
  },
});

export const remove = mutation({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, { projectId }) => {
    const project = await ctx.table("projects").getX(projectId);
    await viewerWithPermissionX(ctx, project.teamId, "Manage Team");
    const lines = await project.edge("projectAssets");
    for (const line of lines) {
      await ctx.table("projectAssets").getX(line._id).delete();
    }
    await project.delete();
  },
});
