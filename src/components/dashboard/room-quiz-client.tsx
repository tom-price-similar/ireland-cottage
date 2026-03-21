"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { QuizResponseType, Priority } from "@/lib/types";

const types: { value: QuizResponseType; label: string }[] = [
  { value: "purchase", label: "Purchase" },
  { value: "diy", label: "DIY" },
  { value: "cosmetic", label: "Cosmetic" },
  { value: "structural", label: "Structural" },
];

const priorities: { value: Priority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export function RoomQuizClient({ roomId }: { roomId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [type, setType] = useState<QuizResponseType>("purchase");
  const [priority, setPriority] = useState<Priority>("medium");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Create the assessment response
    const { data: quizResponse, error: quizError } = await supabase
      .from("quiz_responses")
      .insert({
        room_id: roomId,
        room_photo_id: null,
        submitted_by: user.id,
        description,
        type,
        priority,
        auto_created_todo_id: null,
      })
      .select()
      .single();

    if (quizError) {
      setSaving(false);
      setError(quizError.message);
      return;
    }

    // Auto-create a todo from this assessment response
    const { data: todo, error: todoError } = await supabase
      .from("todos")
      .insert({
        title: description,
        description: null,
        added_by: user.id,
        assigned_to: null,
        status: "todo",
        priority,
        category: type,
        source: "quiz",
        quiz_response_id: quizResponse.id,
        room_id: roomId,
        completed_by: null,
        completed_at: null,
      })
      .select()
      .single();

    // Link the todo back to the assessment response
    if (todo && !todoError) {
      await supabase
        .from("quiz_responses")
        .update({ auto_created_todo_id: todo.id })
        .eq("id", quizResponse.id);
    }

    setSaving(false);
    setDescription("");
    setType("purchase");
    setPriority("medium");
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full bg-white rounded-xl border border-dashed border-gray-300 p-4 text-sm font-medium text-gray-500 hover:border-cottage-green hover:text-cottage-green transition-colors"
      >
        + Flag an item
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-gray-200 p-5 space-y-4"
    >
      <h3 className="font-semibold text-gray-900">Flag an Item</h3>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          What needs doing?
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          placeholder="Describe what needs buying, fixing, or improving..."
          rows={2}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cottage-green focus:border-transparent"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as QuizResponseType)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cottage-green focus:border-transparent"
          >
            {types.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cottage-green focus:border-transparent"
          >
            {priorities.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 bg-cottage-green text-white rounded-lg py-2 text-sm font-medium hover:bg-cottage-green-dark transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Flag item"}
        </button>
      </div>
    </form>
  );
}
