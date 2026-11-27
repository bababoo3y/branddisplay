import { defineEnt, defineEntSchema, getEntDefinitions } from "convex-ents";
import { v } from "convex/values";
import { vPermission, vRole } from "./permissions";

// Example: 7 day soft deletion period for teams
const TEAM_DELETION_DELAY_MS = 7 * 24 * 60 * 60 * 1000;

const schema = defineEntSchema(
  {
    teams: defineEnt({
      name: v.string(),
      isPersonal: v.boolean(),
    })
      .field("slug", v.string(), { unique: true })
      .field("billingCompany", v.optional(v.string()))
      .field("billingAddress1", v.optional(v.string()))
      .field("billingAddress2", v.optional(v.string()))
      .field("billingCity", v.optional(v.string()))
      .field("billingRegion", v.optional(v.string()))
      .field("billingZip", v.optional(v.string()))
      .field("billingCountry", v.optional(v.string()))
      .field("billingPhone", v.optional(v.string()))
      .field("logoStorageId", v.optional(v.id("_storage")))
      .field("brandColor", v.optional(v.string()))
      .edges("messages", { ref: true })
      .edges("members", { ref: true })
      .edges("invites", { ref: true })
      .edges("templates", { ref: true })
      .edges("orders", { ref: true })
      .edges("costCentres", { ref: true })
      .edges("templateFolders", { ref: true })
      .edges("brandAssets", { ref: true })
      .edges("assetTags", { ref: true })
      .edges("projects", { ref: true })
      .deletion("scheduled", { delayMs: TEAM_DELETION_DELAY_MS }),

    users: defineEnt({
      firstName: v.optional(v.string()),
      lastName: v.optional(v.string()),
      fullName: v.string(),
      pictureUrl: v.optional(v.string()),
    })
      .field("email", v.string(), { unique: true })
      .field("tokenIdentifier", v.string(), { unique: true })
      .edges("members", { ref: true, deletion: "soft" })
      .deletion("soft"),

    members: defineEnt({
      searchable: v.string(),
    })
      .edge("team")
      .edge("user")
      .edge("role")
      .index("teamUser", ["teamId", "userId"])
      .searchIndex("searchable", {
        searchField: "searchable",
        filterFields: ["teamId"],
      })
      .edges("messages", { ref: true })
      .edges("templates")
      .edges("orders", { ref: true })
      .edges("projects", { ref: true })
      .deletion("soft"),

    invites: defineEnt({
      inviterEmail: v.string(),
    })
      .field("email", v.string(), { unique: true })
      .edge("team")
      .edge("role"),

    roles: defineEnt({
      isDefault: v.boolean(),
    })
      .field("name", vRole, { unique: true })
      .edges("permissions")
      .edges("members", { ref: true })
      .edges("invites", { ref: true }),

    permissions: defineEnt({})
      .field("name", vPermission, { unique: true })
      .edges("roles"),

    messages: defineEnt({
      text: v.string(),
    })
      .edge("team")
      .edge("member"),

    templates: defineEnt({
      name: v.string(),
    })
      .field("thumbnailStorageId", v.id("_storage"))
      .field("pdfStorageId", v.optional(v.id("_storage")))
      .field("shopifyVariantId", v.string())
      .field("shopifyProductTitle", v.string())
      .field("shopifyVariantTitle", v.string())
      .field("shopifyPrice", v.string())
      .edge("team")
      .edges("members")
      .edges("orders", { ref: true })
      .edge("folder", {
        field: "folderId",
        to: "templateFolders",
        optional: true,
      })
      .edges("brandAssets", { ref: true }),

    templateFolders: defineEnt({
      name: v.string(),
    })
      .edge("team")
      .edges("templates", { ref: true }),

    orders: defineEnt({
      quantity: v.number(),
      note: v.optional(v.string()),
      contactPhone: v.string(),
    })
      .field("shopifyDraftOrderId", v.optional(v.string()))
      .field("shopifyDraftOrderUrl", v.optional(v.string()))
      .field("shopifyError", v.optional(v.string()))
      .edge("team")
      .edge("member")
      .edge("template")
      .edge("costCentre", { field: "costCentreId", optional: true })
      .edges("brandAssets", { ref: true }),

    costCentres: defineEnt({
      name: v.string(),
      address1: v.string(),
      address2: v.optional(v.string()),
      city: v.string(),
      region: v.optional(v.string()),
      zip: v.string(),
      country: v.string(),
      phone: v.optional(v.string()),
    })
      .edge("team")
      .edges("orders", { ref: true }),

    brandAssets: defineEnt({
      name: v.string(),
      totalQuantity: v.number(),
      status: v.union(v.literal("pending"), v.literal("approved")),
    })
      .field("thumbnailStorageId", v.optional(v.id("_storage")))
      .edge("team")
      .edge("template", { field: "templateId", optional: true })
      .edge("order", { field: "sourceOrderId", optional: true })
      .edges("tags", { to: "assetTags" })
      .edges("projectAssets", { ref: true }),

    assetTags: defineEnt({
      name: v.string(),
    })
      .edge("team")
      .edges("brandAssets"),

    projects: defineEnt({
      name: v.string(),
      startDate: v.string(),
      endDate: v.string(),
      location: v.string(),
      contactName: v.string(),
      contactPhone: v.string(),
      contactEmail: v.optional(v.string()),
    })
      .edge("team")
      .edge("member")
      .edges("projectAssets", { ref: true }),

    projectAssets: defineEnt({
      quantity: v.number(),
    })
      .edge("project")
      .edge("asset", { to: "brandAssets" }),

    as: defineEnt({ ["b"]: v.any() }).index("b", ["b"]),
  },
  { schemaValidation: false },
);

export default schema;

export const entDefinitions = getEntDefinitions(schema);
