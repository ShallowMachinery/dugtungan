'use client';

import { useRef, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import GameSummary from "@/app/components/GameSummary";

type Props = {
    roomId: Id<"gameRooms">;
    userId: Id<"users">;
};

export default function GameRoom({ roomId, userId }: Props) {
    const [word, setWord] = useState("");
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const room = useQuery(api.games.game.getRoom, { roomId });
    const submitWord = useMutation(api.games.game.submitWord);
    const startGame = useMutation(api.games.game.startGame);
    const attempts = useQuery(
        api.games.game.getAttempts,
        room?.gameLogId
            ? { gameLogId: room.gameLogId }
            : "skip"
    );
    const player = useQuery(api.games.game.getPlayer, { roomId, userId });

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === "Enter") {
            handleSubmit();
        }
    }

    async function handleSubmit() {
        if (!roomId) return;

        const result = await submitWord({
            roomId,
            userId,
            word,
        });

        if (!result.success) {
            setError(result.error || "Invalid word");
            setWord("");
            inputRef.current?.focus();
            setTimeout(() => setError(null), 1500);
            return;
        }

        setError(null);
        setWord("");
        inputRef.current?.focus();
    }

    if (!room) return <div>Loading...</div>;

    if (!room.isRunning) {
        return (
            <div className="flex flex-col items-center gap-4">
                <div>Waiting to start...</div>

                <button
                    onClick={() =>
                        startGame({ roomId, userId })
                    }
                    className="px-6 py-2 bg-green-600 text-white rounded-lg"
                >
                    Start Game
                </button>

                {room.gameLogId && (
                    <GameSummary gameLogId={room.gameLogId} />
                )}
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col items-center gap-4">
                <div className="text-2xl font-semibold text-green-600">
                    {room.currentSyllable}
                </div>

                <div>Score: {player?.currentScore}</div>

                <input
                    value={word}
                    ref={inputRef}
                    onChange={(e) => setWord(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    placeholder="Enter word..."
                    className={`border px-4 py-2 rounded-md outline-none transition ${error
                        ? "border-red-500 ring-2 ring-red-400"
                        : "border-gray-300 focus:ring-2 focus:ring-blue-400"
                        }`}
                />

                <button
                    onClick={handleSubmit}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg"
                >
                    Submit
                </button>
            </div>
            {attempts?.map((a) => (
                <div key={a._id} className="text-sm">
                    {a.attemptedWord} ({a.syllable})
                </div>
            ))}
            {error && (
                <div className="text-red-500 text-sm">{error}</div>
            )}
        </div>
    );
}