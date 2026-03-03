'use client';

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

type Props = {
  gameLogId: Id<"gameLogs">;
};

export default function GameSummary({ gameLogId }: Props) {
  const attempts = useQuery(
    api.games.game.getAttempts,
    { gameLogId }
  );

  const log = useQuery(
    api.games.game.getGameLog,
    { gameLogId }
  );

  if (!attempts || !log) return <div>Loading...</div>;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">Game Over</h2>

      <div>
        Winner: {log.winnerPlayerId}
      </div>

      <div>
        Total Attempts: {attempts?.length ?? 0}
      </div>

      <div className="border p-4 rounded-md">
        <h3 className="font-semibold mb-2">
          Attempts
        </h3>

        {attempts.map((a) => (
          <div
            key={a._id}
            className={`text-sm ${
              a.success ? "text-green-600" : "text-red-500"
            }`}
          >
            {a.attemptedWord} ({a.syllable})
          </div>
        ))}
      </div>
    </div>
  );
}