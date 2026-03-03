import { defineSchema } from "convex/server";
import { users } from "./users/schema";
import { achievements, userAchievements } from "./achievements/schema";
import { userActivity } from "./activity/schema";
import { userWordsPlayed } from "./wordsPlayed/schema";
import { gameRooms, gameRoomPlayers, gameLogs, gameAttempts } from "./games/schema";
import { words } from "./words/schema";

export default defineSchema({
    users,
    gameRooms,
    gameRoomPlayers,
    gameLogs,
    gameAttempts,
    words,
    achievements,
    userAchievements,
    userActivity,
    userWordsPlayed,
  });