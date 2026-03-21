export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { RoomQuizClient } from "@/components/dashboard/room-quiz-client";
import type { Room, RoomPhoto, QuizResponse } from "@/lib/types";

export default async function RoomQuizPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const supabase = await createClient();

  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (!room) notFound();

  const { data: photos } = await supabase
    .from("room_photos")
    .select("*")
    .eq("room_id", roomId)
    .order("display_order");

  const { data: responses } = await supabase
    .from("quiz_responses")
    .select("*, profiles:submitted_by(display_name)")
    .eq("room_id", roomId)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/quiz"
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          &larr; Rooms
        </Link>
        <h1 className="text-xl font-bold text-gray-900">
          {(room as Room).name}
        </h1>
      </div>

      {(room as Room).description && (
        <p className="text-sm text-gray-500">{(room as Room).description}</p>
      )}

      {/* Photo gallery */}
      {photos && photos.length > 0 ? (
        <div className={`grid gap-3 ${(photos as RoomPhoto[]).length === 1 ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-3"}`}>
          {(photos as RoomPhoto[]).map((photo) => (
            <div key={photo.id} className="relative group">
              <img
                src={photo.image_url}
                alt={photo.caption || (room as Room).name}
                className={`w-full object-cover rounded-lg border border-gray-200 ${(photos as RoomPhoto[]).length === 1 ? "max-h-96" : "h-32"}`}
              />
              {photo.caption && (
                <p className="text-xs text-gray-500 mt-1">{photo.caption}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-xl border border-dashed border-gray-300 p-8 text-center">
          <p className="text-sm text-gray-400">
            No photos yet. Photos will be added soon.
          </p>
        </div>
      )}

      {/* Flag an item form */}
      <RoomQuizClient roomId={roomId} />

      {/* Existing flagged items */}
      {responses && responses.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-gray-900">
            Flagged Items ({responses.length})
          </h2>
          {(responses as QuizResponse[]).map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant={
                        r.type === "structural"
                          ? "red"
                          : r.type === "purchase"
                            ? "blue"
                            : r.type === "diy"
                              ? "orange"
                              : "purple"
                      }
                    >
                      {r.type}
                    </Badge>
                    <Badge
                      variant={
                        r.priority === "high"
                          ? "red"
                          : r.priority === "medium"
                            ? "yellow"
                            : "default"
                      }
                    >
                      {r.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700">{r.description}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {r.profiles?.display_name} &middot;{" "}
                    {new Date(r.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
