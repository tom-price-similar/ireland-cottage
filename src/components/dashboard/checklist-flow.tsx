"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { Checklist, ChecklistItem, CompletedItem } from "@/lib/types";

type Stage = "select" | "flow" | "summary" | "done";

export function ChecklistFlow({
  checkIn,
  checkOut,
}: {
  checkIn: Checklist | null;
  checkOut: Checklist | null;
}) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("select");
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedItems, setCompletedItems] = useState<CompletedItem[]>([]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  function startChecklist(type: "check_in" | "check_out") {
    const cl = type === "check_in" ? checkIn : checkOut;
    if (!cl) return;
    setChecklist(cl);
    setCompletedItems(
      cl.items.map((item: ChecklistItem) => ({
        item_id: item.id,
        completed: false,
        completed_at: null,
      }))
    );
    setCurrentStep(0);
    setStage("flow");
  }

  function markDone() {
    setCompletedItems((prev) =>
      prev.map((ci, i) =>
        i === currentStep
          ? { ...ci, completed: true, completed_at: new Date().toISOString() }
          : ci
      )
    );
    if (currentStep < (checklist?.items.length ?? 0) - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      setStage("summary");
    }
  }

  function goBack() {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    }
  }

  async function confirmCompletion() {
    if (!checklist) return;
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("checklist_completions").insert({
      checklist_id: checklist.id,
      completed_by: user.id,
      type: checklist.type,
      completed_items: completedItems,
      notes: notes || null,
      completed_at: new Date().toISOString(),
    });

    setSaving(false);
    setStage("done");
    router.refresh();
  }

  function reset() {
    setStage("select");
    setChecklist(null);
    setCurrentStep(0);
    setCompletedItems([]);
    setNotes("");
  }

  // Select stage
  if (stage === "select") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => startChecklist("check_in")}
          disabled={!checkIn}
          className="bg-white rounded-xl border border-gray-200 p-6 text-left hover:border-cottage-green transition-colors disabled:opacity-50"
        >
          <h3 className="font-semibold text-gray-900 text-lg">Opening Up</h3>
          <p className="text-sm text-gray-500 mt-1">
            {checkIn?.items.length ?? 0} steps to open the house
          </p>
        </button>
        <button
          onClick={() => startChecklist("check_out")}
          disabled={!checkOut}
          className="bg-white rounded-xl border border-gray-200 p-6 text-left hover:border-cottage-green transition-colors disabled:opacity-50"
        >
          <h3 className="font-semibold text-gray-900 text-lg">Closing Down</h3>
          <p className="text-sm text-gray-500 mt-1">
            {checkOut?.items.length ?? 0} steps to close the house
          </p>
        </button>
      </div>
    );
  }

  // Flow stage
  if (stage === "flow" && checklist) {
    const item = checklist.items[currentStep] as ChecklistItem;
    const isCompleted = completedItems[currentStep]?.completed;

    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-400">
            Step {currentStep + 1} of {checklist.items.length}
          </span>
          <button onClick={reset} className="text-sm text-gray-400 hover:text-gray-600">
            Cancel
          </button>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-1.5 mb-6">
          <div
            className="bg-cottage-green rounded-full h-1.5 transition-all"
            style={{
              width: `${((currentStep + (isCompleted ? 1 : 0)) / checklist.items.length) * 100}%`,
            }}
          />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {item.title}
        </h3>
        <p className="text-sm text-gray-600 mb-6">{item.description}</p>
        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.title}
            className="rounded-lg mb-6 w-full object-cover max-h-48"
          />
        )}
        <div className="flex gap-3">
          {currentStep > 0 && (
            <button
              onClick={goBack}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={markDone}
            className="flex-1 bg-cottage-green text-white rounded-lg py-2 text-sm font-medium hover:bg-cottage-green-dark transition-colors"
          >
            {currentStep < checklist.items.length - 1 ? "Done — Next" : "Done — Review"}
          </button>
        </div>
      </div>
    );
  }

  // Summary stage
  if (stage === "summary" && checklist) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg mx-auto space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Summary</h3>
        <div className="space-y-2">
          {checklist.items.map((item: ChecklistItem, i: number) => (
            <div key={item.id} className="flex items-center gap-2 text-sm">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  completedItems[i]?.completed
                    ? "bg-green-100 text-green-600"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {completedItems[i]?.completed ? "\u2713" : "\u2022"}
              </span>
              <span className="text-gray-700">{item.title}</span>
            </div>
          ))}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anything to note for the next person..."
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cottage-green focus:border-transparent"
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setCurrentStep(0);
              setStage("flow");
            }}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Go back
          </button>
          <button
            onClick={confirmCompletion}
            disabled={saving}
            className="flex-1 bg-cottage-green text-white rounded-lg py-2 text-sm font-medium hover:bg-cottage-green-dark transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Confirm completion"}
          </button>
        </div>
      </div>
    );
  }

  // Done stage
  if (stage === "done") {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-lg mx-auto text-center space-y-3">
        <div className="text-3xl">&#10003;</div>
        <h3 className="text-lg font-semibold text-gray-900">All done!</h3>
        <p className="text-sm text-gray-500">
          {checklist?.type === "check_in"
            ? "The house is open and ready."
            : "The house is closed up safely."}
        </p>
        <button
          onClick={reset}
          className="text-sm text-cottage-green hover:text-cottage-green-dark transition-colors"
        >
          Back to checklist
        </button>
      </div>
    );
  }

  return null;
}
