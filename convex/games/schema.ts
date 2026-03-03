import { defineTable } from "convex/server";
import { v } from "convex/values";

export const gameRooms = defineTable({
  gameRoomCode: v.string(),
  gameLogId: v.optional(v.id("gameLogs")),
  hostId: v.id("users"),
  difficulty: v.union(v.literal("madali"), v.literal("katamtaman"), v.literal("mahirap")),
  isPublic: v.boolean(),
  isRunning: v.boolean(),
  playerLimit: v.number(),
  scoreLimit: v.number(),
  livesPerPlayer: v.number(),
  turnTimeMax: v.number(),
  turnTimeMin: v.number(),
  currentTurnIndex: v.number(),
  roundNumber: v.number(),
  currentSyllable: v.string(),
  createdAt: v.number(),
})
  .index("by_code", ["gameRoomCode"])
  .index("by_host", ["hostId"]);

export const gameRoomPlayers = defineTable({
  gameRoomId: v.id("gameRooms"),
  userId: v.id("users"),
  joinedAt: v.number(),
  turnIndex: v.number(),
  attempts: v.number(),
  isAlive: v.boolean(),
  currentScore: v.number(),
})
  .index("by_room", ["gameRoomId"])
  .index("by_user", ["userId"]);

export const gameLogs = defineTable({
  gameRoomId: v.id("gameRooms"),
  hostId: v.id("users"),
  difficulty: v.string(),
  gameDuration: v.number(),
  totalRounds: v.number(),
  winnerPlayerId: v.id("users"),
  createdAt: v.number(),
  completedAt: v.number(),
})
  .index("by_room", ["gameRoomId"]);

export const gameAttempts = defineTable({
  gameLogId: v.id("gameLogs"),
  userId: v.id("users"),
  syllable: v.string(),
  attemptedWord: v.string(),
  success: v.boolean(),
  turnIndex: v.number(),
  attemptIndex: v.number(),
  timestamp: v.number(),
})
  .index("by_gameLog", ["gameLogId"])
  .index("by_user", ["userId"]);