import { defineTable } from "convex/server";
import { v } from "convex/values";

export const userActivity = defineTable({       
    userId: v.id("users"),
    isActive: v.boolean(),
    isPlaying: v.boolean(),
    roomId: v.optional(v.id("gameRooms")),
  })
    .index("by_user", ["userId"]);