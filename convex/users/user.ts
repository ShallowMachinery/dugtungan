import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const createUser = mutation({
  args: {
    username: v.string(),
    fullName: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("users", {
      username: args.username,
      fullName: args.fullName,
      email: args.email,
      avatarURL: undefined,
      experiencePoints: 0,
      createdAt: Date.now(),
    });
  },
});