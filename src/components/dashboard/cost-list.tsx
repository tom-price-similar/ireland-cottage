"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Badge, categoryColors } from "@/components/ui/badge";
import type { Cost, CostCategory } from "@/lib/types";

const categories: CostCategory[] = [
  "materials",
  "trades",
  "furnishing",
  "maintenance",
  "utilities",
  "other",
];

export function CostList({
  costs,
  userId,
}: {
  costs: Cost[];
  userId: string;
}) {
  const router = useRouter();
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered =
    filterCategory === "all"
      ? costs
      : costs.filter((c) => c.category === filterCategory);

  async function handleDelete(id: string) {
    if (!confirm("Delete this cost?")) return;
    setDeleting(id);
    const supabase = createClient();
    await supabase.from("costs").delete().eq("id", id);
    setDeleting(null);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 overflow-x-auto">
        <button
          onClick={() => setFilterCategory("all")}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            filterCategory === "all"
              ? "bg-gray-900 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              filterCategory === cat
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">
          No costs recorded yet
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((cost) => (
            <div
              key={cost.id}
              className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {cost.description}
                  </p>
                  <Badge variant={categoryColors[cost.category]}>
                    {cost.category}
                  </Badge>
                </div>
                <p className="text-xs text-gray-400">
                  {cost.profiles?.display_name} &middot;{" "}
                  {new Date(cost.date_spent).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <span className="font-semibold text-gray-900 whitespace-nowrap">
                  &euro;{Number(cost.amount).toFixed(2)}
                </span>
                {cost.added_by === userId && (
                  <button
                    onClick={() => handleDelete(cost.id)}
                    disabled={deleting === cost.id}
                    className="text-xs text-gray-300 hover:text-red-500 transition-colors"
                  >
                    {deleting === cost.id ? "..." : "\u00D7"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
