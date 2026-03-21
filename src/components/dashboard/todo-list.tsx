"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Badge, categoryColors, priorityColors } from "@/components/ui/badge";
import type { Todo, TodoStatus, Profile } from "@/lib/types";

const statusLabels: Record<TodoStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

const statusOrder: TodoStatus[] = ["todo", "in_progress", "done"];

export function TodoList({
  todos,
  userId,
  profiles,
}: {
  todos: Todo[];
  userId: string;
  profiles: Pick<Profile, "id" | "display_name">[];
}) {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  let filtered = todos;
  if (filterStatus !== "all") filtered = filtered.filter((t) => t.status === filterStatus);
  if (filterCategory !== "all") filtered = filtered.filter((t) => t.category === filterCategory);
  if (filterPriority !== "all") filtered = filtered.filter((t) => t.priority === filterPriority);

  const grouped = statusOrder.reduce(
    (acc, status) => {
      acc[status] = filtered.filter((t) => t.status === status);
      return acc;
    },
    {} as Record<TodoStatus, Todo[]>
  );

  const allDone = todos.filter((t) => t.status === "done").length;
  const total = todos.length;

  async function updateStatus(id: string, status: TodoStatus) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const updates: Record<string, unknown> = { status };
    if (status === "done") {
      updates.completed_by = user?.id;
      updates.completed_at = new Date().toISOString();
    } else {
      updates.completed_by = null;
      updates.completed_at = null;
    }

    await supabase.from("todos").update(updates).eq("id", id);
    router.refresh();
  }

  async function deleteTodo(id: string) {
    if (!confirm("Delete this todo?")) return;
    const supabase = createClient();
    await supabase.from("todos").delete().eq("id", id);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-gray-100 rounded-full h-2">
          <div
            className="bg-cottage-green rounded-full h-2 transition-all"
            style={{ width: `${total > 0 ? (allDone / total) * 100 : 0}%` }}
          />
        </div>
        <span className="text-sm font-medium text-gray-500">
          {allDone}/{total} done
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-lg border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-cottage-green"
        >
          <option value="all">All statuses</option>
          {statusOrder.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s]}
            </option>
          ))}
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-lg border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-cottage-green"
        >
          <option value="all">All categories</option>
          <option value="purchase">Purchase</option>
          <option value="diy">DIY</option>
          <option value="cosmetic">Cosmetic</option>
          <option value="structural">Structural</option>
          <option value="admin">Admin</option>
          <option value="other">Other</option>
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="rounded-lg border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-cottage-green"
        >
          <option value="all">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Grouped list */}
      {statusOrder.map((status) => {
        const items = grouped[status];
        if (filterStatus !== "all" && filterStatus !== status) return null;
        return (
          <div key={status}>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
              {statusLabels[status]} ({items.length})
            </h3>
            {items.length === 0 ? (
              <p className="text-xs text-gray-300 mb-4">No items</p>
            ) : (
              <div className="space-y-2 mb-4">
                {items.map((todo) => (
                  <div
                    key={todo.id}
                    className={`bg-white rounded-xl border border-gray-200 p-4 ${
                      todo.status === "done" ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p
                            className={`text-sm font-medium ${
                              todo.status === "done"
                                ? "line-through text-gray-400"
                                : "text-gray-900"
                            }`}
                          >
                            {todo.title}
                          </p>
                          <Badge variant={categoryColors[todo.category]}>
                            {todo.category}
                          </Badge>
                          <Badge variant={priorityColors[todo.priority]}>
                            {todo.priority}
                          </Badge>
                          {todo.source === "quiz" && (
                            <Badge variant="blue">from assessment</Badge>
                          )}
                        </div>
                        {todo.description && (
                          <p className="text-xs text-gray-500 mb-1">
                            {todo.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-400">
                          {todo.profiles?.display_name}
                          {todo.rooms?.name && ` \u00B7 ${todo.rooms.name}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <select
                          value={todo.status}
                          onChange={(e) =>
                            updateStatus(todo.id, e.target.value as TodoStatus)
                          }
                          className="rounded border border-gray-200 px-1.5 py-0.5 text-xs focus:outline-none"
                        >
                          {statusOrder.map((s) => (
                            <option key={s} value={s}>
                              {statusLabels[s]}
                            </option>
                          ))}
                        </select>
                        {todo.added_by === userId && (
                          <button
                            onClick={() => deleteTodo(todo.id)}
                            className="text-xs text-gray-300 hover:text-red-500 transition-colors ml-1"
                          >
                            &times;
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
