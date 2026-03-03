import { defineTable } from "convex/server";
import { v } from "convex/values";

export const achievements = defineTable({
    category: v.string(),
    name: v.string(),
    description: v.string(),
  });
  
  export const userAchievements = defineTable({
    userId: v.id("users"),
    achievementId: v.id("achievements"),
    achievedAt: v.number(),
  })
    .index("by_user", ["userId"]);