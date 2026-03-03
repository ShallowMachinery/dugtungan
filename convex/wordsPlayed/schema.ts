import { defineTable } from "convex/server";
import { v } from "convex/values";

export const userWordsPlayed = defineTable({
    userId: v.id("users"),
    gameLogId: v.id("gameLogs"),
    word: v.string(),
    syllable: v.string(),
    playedAt: v.number(),
    success: v.boolean(),
    score: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_gameLog", ["gameLogId"]);