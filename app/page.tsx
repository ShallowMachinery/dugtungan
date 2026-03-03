'use client';

import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import CreateRoom from "@/app/components/CreateRoom";
import GameRoom from "@/app/components/GameRoom";

export default function Home() {
  const [roomId, setRoomId] = useState<Id<"gameRooms"> | null>(null);
  const [userId, setUserId] = useState<Id<"users"> | null>(null);

  return (
    <main className="flex flex-col items-center gap-6 p-10">
      <h1 className="text-3xl font-bold">Dugtungan</h1>

      {!roomId && <CreateRoom onRoomCreated={(roomId, userId) => {
        setRoomId(roomId);
        setUserId(userId);
      }} />}
      {roomId && userId && <GameRoom roomId={roomId} userId={userId} />}
    </main>
  );
}