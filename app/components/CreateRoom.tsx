'use client';

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import DifficultySelector from "./DifficultySelector";

type Props = {
  onRoomCreated: (roomId: Id<"gameRooms">, userId: Id<"users">) => void;
};

export default function CreateRoom({ onRoomCreated }: Props) {
  const [difficulty, setDifficulty] = useState<
    "madali" | "katamtaman" | "mahirap"
  >("madali");

  const createRoom = useMutation(api.games.game.createRoom);
  const createUser = useMutation(api.users.user.createUser);

  async function handleCreateRoom() {
    const userId = await createUser({
      username: "testuser",
      fullName: "Test User",
      email: "test@example.com",
    });

    const roomId = await createRoom({
      hostId: userId,
      difficulty,
      isPublic: true,
      playerLimit: 4,
    });

    onRoomCreated(roomId, userId);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <DifficultySelector
        difficulty={difficulty}
        onChange={setDifficulty}
      />

      <button
        onClick={handleCreateRoom}
        className="px-6 py-3 bg-black text-white rounded-lg"
      >
        Create Room
      </button>
    </div>
  );
}