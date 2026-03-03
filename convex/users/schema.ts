import { defineTable } from "convex/server";
import { v } from "convex/values";

export const users = defineTable({
  username: v.string(),
  fullName: v.string(),
  email: v.string(),
  avatarURL: v.optional(v.string()),
  experiencePoints: v.number(),
  lastLoginAt: v.optional(v.number()),
  createdAt: v.number(),
}).index("by_email", ["email"]);