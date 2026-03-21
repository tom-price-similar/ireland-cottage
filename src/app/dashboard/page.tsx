export const dynamic = "force-dynamic";

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge, categoryColors, priorityColors } from "@/components/ui/badge";
import type { ChecklistCompletion, Cost, Todo } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch all data in parallel
  const [
    { data: lastCheckIn },
    { data: lastCheckOut },
    { data: costs },
    { data: todos },
    { data: quizResponses },
    { data: rooms },
  ] = await Promise.all([
    supabase
      .from("checklist_completions")
      .select("*, profiles:completed_by(display_name)")
      .eq("type", "check_in")
      .order("completed_at", { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from("checklist_completions")
      .select("*, profiles:completed_by(display_name)")
      .eq("type", "check_out")
      .order("completed_at", { ascending: false })
      .limit(1)
      .single(),
    supabase.from("costs").select("amount, category"),
    supabase.from("todos").select("id, status, priority"),
    supabase.from("quiz_responses").select("id"),
    supabase.from("rooms").select("id"),
  ]);

  const totalSpent =
    (costs as Cost[] | null)?.reduce((sum, c) => sum + Number(c.amount), 0) ??
    0;

  const categoryBreakdown: Record<string, number> = {};
  (costs as Cost[] | null)?.forEach((c) => {
    categoryBreakdown[c.category] =
      (categoryBreakdown[c.category] || 0) + Number(c.amount);
  });

  const allTodos = (todos as Todo[] | null) ?? [];
  const todosDone = allTodos.filter((t) => t.status === "done").length;
  const todosTotal = allTodos.length;
  const highPriority = allTodos.filter(
    (t) => t.priority === "high" && t.status !== "done"
  );

  const roomCount = rooms?.length ?? 0;
  const flaggedCount = quizResponses?.length ?? 0;

  function formatDate(dateStr: string | undefined) {
    if (!dateStr) return "Never";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* House status */}
        <Card>
          <CardHeader title="House Status" href="/dashboard/checklist" />
          <div className="space-y-2 text-sm">
            <p className="text-gray-600">
              <span className="font-medium text-gray-900">Last opened:</span>{" "}
              {lastCheckIn
                ? `${(lastCheckIn as ChecklistCompletion).profiles?.display_name} on ${formatDate((lastCheckIn as ChecklistCompletion).completed_at)}`
                : "No check-ins yet"}
            </p>
            <p className="text-gray-600">
              <span className="font-medium text-gray-900">Last closed:</span>{" "}
              {lastCheckOut
                ? `${(lastCheckOut as ChecklistCompletion).profiles?.display_name} on ${formatDate((lastCheckOut as ChecklistCompletion).completed_at)}`
                : "No check-outs yet"}
            </p>
          </div>
          <Link
            href="/dashboard/checklist"
            className="mt-3 inline-block text-sm font-medium text-cottage-green hover:text-cottage-green-dark transition-colors"
          >
            Start check-in/out
          </Link>
        </Card>

        {/* Costs summary */}
        <Card>
          <CardHeader title="Costs" href="/dashboard/costs" />
          <p className="text-2xl font-bold text-gray-900">
            &euro;{totalSpent.toLocaleString("en-IE", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-gray-500 mb-2">Total spent to date</p>
          {Object.keys(categoryBreakdown).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(categoryBreakdown).map(([cat, amount]) => (
                <Badge key={cat} variant={categoryColors[cat]}>
                  {cat}: &euro;{amount.toFixed(0)}
                </Badge>
              ))}
            </div>
          )}
        </Card>

        {/* Airbnb readiness */}
        <Card>
          <CardHeader title="Airbnb Readiness" href="/dashboard/todos" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div
                  className="bg-cottage-green rounded-full h-2 transition-all"
                  style={{
                    width: `${todosTotal > 0 ? (todosDone / todosTotal) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="text-sm font-medium text-gray-600">
                {todosDone}/{todosTotal}
              </span>
            </div>
            <p className="text-sm text-gray-500">
              {todosTotal - todosDone} items remaining
            </p>
            {highPriority.length > 0 && (
              <p className="text-sm">
                <Badge variant="red">{highPriority.length} high priority</Badge>
              </p>
            )}
          </div>
        </Card>

        {/* Room assessment */}
        <Card>
          <CardHeader title="Room Assessment" href="/dashboard/quiz" />
          <p className="text-sm text-gray-600">
            <span className="font-medium text-gray-900">{roomCount}</span>{" "}
            rooms,{" "}
            <span className="font-medium text-gray-900">{flaggedCount}</span>{" "}
            items flagged
          </p>
          <Link
            href="/dashboard/quiz"
            className="mt-3 inline-block text-sm font-medium text-cottage-green hover:text-cottage-green-dark transition-colors"
          >
            Start assessment
          </Link>
        </Card>
      </div>
    </div>
  );
}
