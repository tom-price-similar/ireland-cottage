export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Room, QuizResponse } from "@/lib/types";

export default async function QuizPage() {
  const supabase = await createClient();

  const { data: rooms } = await supabase
    .from("rooms")
    .select("*, room_photos(id)")
    .order("display_order");

  const { data: quizResponses } = await supabase
    .from("quiz_responses")
    .select("room_id");

  // Count flagged items per room
  const flaggedByRoom: Record<string, number> = {};
  (quizResponses as Pick<QuizResponse, "room_id">[] | null)?.forEach((r) => {
    flaggedByRoom[r.room_id] = (flaggedByRoom[r.room_id] || 0) + 1;
  });

  const totalFlagged = quizResponses?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Room Assessment</h1>
        <Badge variant="default">{totalFlagged} items flagged</Badge>
      </div>

      <p className="text-sm text-gray-500">
        Walk through each room, review photos, and flag anything that needs
        buying or fixing. Flagged items automatically become todos.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(rooms as (Room & { room_photos: { id: string }[] })[] | null)?.map(
          (room) => (
            <Link key={room.id} href={`/dashboard/quiz/${room.id}`}>
              <Card className="hover:border-cottage-green transition-colors cursor-pointer">
                <h3 className="font-semibold text-gray-900">{room.name}</h3>
                {room.description && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    {room.description}
                  </p>
                )}
                <div className="flex gap-3 mt-2 text-xs text-gray-400">
                  <span>{room.room_photos?.length ?? 0} photos</span>
                  <span>{flaggedByRoom[room.id] ?? 0} flagged</span>
                </div>
              </Card>
            </Link>
          )
        )}
      </div>

      {/* Summary of all flagged items */}
      {totalFlagged > 0 && <AllFlaggedItems />}
    </div>
  );
}

async function AllFlaggedItems() {
  const supabase = await createClient();
  const { data: responses } = await supabase
    .from("quiz_responses")
    .select("*, profiles:submitted_by(display_name), rooms(name)")
    .order("created_at", { ascending: false });

  if (!responses || responses.length === 0) return null;

  // Group by room
  const byRoom: Record<string, QuizResponse[]> = {};
  (responses as QuizResponse[]).forEach((r) => {
    const roomName = r.rooms?.name ?? "Unknown";
    if (!byRoom[roomName]) byRoom[roomName] = [];
    byRoom[roomName].push(r);
  });

  return (
    <Card>
      <h2 className="font-semibold text-gray-900 mb-3">All Flagged Items</h2>
      <div className="space-y-4">
        {Object.entries(byRoom).map(([roomName, items]) => (
          <div key={roomName}>
            <h3 className="text-sm font-medium text-gray-500 mb-1.5">
              {roomName}
            </h3>
            <div className="space-y-1.5">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-2 text-sm">
                  <Badge
                    variant={
                      item.type === "structural"
                        ? "red"
                        : item.type === "purchase"
                          ? "blue"
                          : item.type === "diy"
                            ? "orange"
                            : "purple"
                    }
                  >
                    {item.type}
                  </Badge>
                  <span className="text-gray-700">{item.description}</span>
                  <span className="text-xs text-gray-400 ml-auto">
                    {item.profiles?.display_name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
