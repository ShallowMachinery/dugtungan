import { defineTable } from "convex/server";
import { v } from "convex/values";

export const words = defineTable({
    word: v.string(),
    normalized: v.string(),
}).index("by_normalized", ["normalized"]);
