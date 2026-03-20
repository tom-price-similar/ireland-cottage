export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { ChecklistFlow } from "@/components/dashboard/checklist-flow";
import { Card } from "@/components/ui/card";
import type { Checklist, ChecklistCompletion } from "@/lib/types";

export default async function ChecklistPage() {
  const supabase = await createClient();

  const { data: checklists } = await supabase
    .from("checklists")
    .select("*")
    .order("type");

  const { data: recentCompletions } = await supabase
    .from("checklist_completions")
    .select("*, profiles:completed_by(display_name)")
    .order("completed_at", { ascending: false })
    .limit(5);

  const checkIn = (checklists as Checklist[] | null)?.find(
    (c) => c.type === "check_in"
  );
  const checkOut = (checklists as Checklist[] | null)?.find(
    (c) => c.type === "check_out"
  );

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Check-in / Check-out</h1>

      <ChecklistFlow checkIn={checkIn ?? null} checkOut={checkOut ?? null} />

      {recentCompletions && recentCompletions.length > 0 && (
        <Card>
          <h2 className="font-semibold text-gray-900 mb-3">Recent History</h2>
          <div className="space-y-2">
            {(recentCompletions as ChecklistCompletion[]).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-gray-600">
                  <span className="font-medium text-gray-900">
                    {c.profiles?.display_name}
                  </span>{" "}
                  completed{" "}
                  <span className="font-medium">
                    {c.type === "check_in" ? "opening up" : "closing down"}
                  </span>
                </span>
                <span className="text-gray-400 text-xs">
                  {new Date(c.completed_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
