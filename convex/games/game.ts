import { mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { syllables } from "../words/syllables";

export const createRoom = mutation({
  args: {
    hostId: v.id("users"),
    difficulty: v.union(
      v.literal("madali"),
      v.literal("katamtaman"),
      v.literal("mahirap")
    ),
    isPublic: v.boolean(),
    playerLimit: v.number(),
  },
  handler: async (ctx, args) => {
    const list = syllables[args.difficulty];
    const randomSyllable =
      list[Math.floor(Math.random() * list.length)];

    const roomId = await ctx.db.insert("gameRooms", {
      gameRoomCode: crypto.randomUUID().slice(0, 6),
      hostId: args.hostId,
      difficulty: args.difficulty,
      isPublic: args.isPublic,
      isRunning: false,
      playerLimit: args.playerLimit,
      scoreLimit: 10,
      livesPerPlayer: 3,
      turnTimeMax: 30,
      turnTimeMin: 5,
      currentTurnIndex: 0,
      roundNumber: 1,
      currentSyllable: randomSyllable,
      createdAt: Date.now(),
    });

    // Host auto-joins
    await ctx.db.insert("gameRoomPlayers", {
      gameRoomId: roomId,
      userId: args.hostId,
      joinedAt: Date.now(),
      turnIndex: 0,
      attempts: 0,
      isAlive: true,
      currentScore: 0,
    });

    return roomId;
  },
});

export const getRoom = query({
  args: { roomId: v.id("gameRooms") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.roomId);
  },
});

export const startGame = mutation({
  args: {
    roomId: v.id("gameRooms"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room not found");

    if (room.hostId !== args.userId) {
      throw new Error("Only host can start the game");
    }

    // Create game log immediately
    const gameLogId = await ctx.db.insert("gameLogs", {
      gameRoomId: args.roomId,
      hostId: room.hostId,
      difficulty: room.difficulty,
      gameDuration: 0,
      totalRounds: 0,
      winnerPlayerId: room.hostId, // temporary
      createdAt: Date.now(),
      completedAt: 0,
    });

    await ctx.db.patch(args.roomId, {
      isRunning: true,
      gameLogId: gameLogId,
    });

    const players = await ctx.db
      .query("gameRoomPlayers")
      .withIndex("by_room", (q) =>
        q.eq("gameRoomId", args.roomId)
      )
      .collect();

    for (const p of players) {
      await ctx.db.patch(p._id, {
        currentScore: 0,
        attempts: 0,
      });
    }

    return { success: true, gameLogId: gameLogId };
  },
});

export const getPlayer = query({
  args: {
    roomId: v.id("gameRooms"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("gameRoomPlayers")
      .withIndex("by_room", (q) =>
        q.eq("gameRoomId", args.roomId)
      )
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .unique();
  },
});

export const getAttempts = query({
  args: { gameLogId: v.id("gameLogs") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("gameAttempts")
      .withIndex("by_gameLog", (q) =>
        q.eq("gameLogId", args.gameLogId)
      )
      .collect();
  },
});

export const getGameLog = query({
  args: { gameLogId: v.id("gameLogs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.gameLogId);
  },
});

export const submitWord = mutation({
  args: {
    roomId: v.id("gameRooms"),
    userId: v.id("users"),
    word: v.string(),
  },
  handler: async (ctx, args) => {
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room not found");
    if (!room.isRunning) throw new Error("Game has not started");

    const player = await ctx.db
      .query("gameRoomPlayers")
      .withIndex("by_room", (q) =>
        q.eq("gameRoomId", args.roomId)
      )
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .unique();

    if (!player) throw new Error("Player not in room");

    // Turn validation
    if (player.turnIndex !== room.currentTurnIndex) {
      throw new Error("Not your turn");
    }

    if (!room.gameLogId) throw new Error("Game log not found");

    const normalized = args.word.trim().toLowerCase();
    const attemptIndex = player.attempts + 1;

    const log = await ctx.db.get(room.gameLogId);

    // Dictionary validation
    let isValid = true;
    let errorMessage: string | null = null;

    const existingWord = await ctx.db
      .query("words")
      .withIndex("by_normalized", (q) =>
        q.eq("normalized", normalized)
      )
      .unique();

    if (!existingWord) {
      isValid = false;
      errorMessage = "Word not found in dictionary";
    }

    if (isValid && !normalized.includes(room.currentSyllable)) {
      isValid = false;
      errorMessage = `Word must contain "${room.currentSyllable}"`;
    }

    if (isValid) {
      const duplicate = await ctx.db
        .query("gameAttempts")
        .withIndex("by_gameLog", (q) =>
          q.eq("gameLogId", room.gameLogId!)
        )
        .filter((q) =>
          q.eq(q.field("attemptedWord"), normalized)
        )
        .first();

      if (duplicate) {
        isValid = false;
        errorMessage = "Word already used in this match";
      }
    }

    // -------- ALWAYS LOG ATTEMPT --------
    await ctx.db.insert("gameAttempts", {
      gameLogId: room.gameLogId,
      userId: args.userId,
      syllable: room.currentSyllable,
      attemptedWord: normalized,
      success: isValid,
      turnIndex: room.currentTurnIndex,
      attemptIndex,

      timestamp: Date.now(),
    });

    // Increment attempts no matter what
    await ctx.db.patch(player._id, {
      attempts: attemptIndex,
    });

    if (!isValid) {
      return { success: false, error: errorMessage };
    }

    // If valid, update score
    const newScore = player.currentScore + 1;

    await ctx.db.patch(player._id, {
      currentScore: newScore,
    });

    // Track user word history
    await ctx.db.insert("userWordsPlayed", {
      userId: args.userId,
      gameLogId: room.gameLogId!,
      word: normalized,
      syllable: room.currentSyllable,
      playedAt: Date.now(),
      success: true,
      score: 1,
    });

    // Check win
    if (newScore >= room.scoreLimit) {
      await ctx.db.patch(room.gameLogId, {
        completedAt: Date.now(),
        winnerPlayerId: args.userId,
      });

      await ctx.db.patch(args.roomId, {
        isRunning: false,
      });

      return { success: true, winner: args.userId };
    }

    // Advance turn
    const playersInRoom = await ctx.db
      .query("gameRoomPlayers")
      .withIndex("by_room", (q) =>
        q.eq("gameRoomId", args.roomId)
      )
      .collect();

    const nextTurn =
      (room.currentTurnIndex + 1) % playersInRoom.length;

    const list = syllables[room.difficulty];
    const newSyllable =
      list[Math.floor(Math.random() * list.length)];

    await ctx.db.patch(args.roomId, {
      currentTurnIndex: nextTurn,
      currentSyllable: newSyllable,
    });

    return { success: true };
  },
});

