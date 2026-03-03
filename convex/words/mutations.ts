import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const insertWordsBatch = mutation({
    args: {
      words: v.array(
        v.object({
          word: v.string(),
          normalized: v.string(),
        })
      ),
    },
    handler: async (ctx, args) => {
      for (const word of args.words) {
        await ctx.db.insert("words", word);
      }
    },
  });