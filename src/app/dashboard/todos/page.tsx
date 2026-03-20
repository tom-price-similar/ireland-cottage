export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { AddTodoForm } from "@/components/dashboard/add-todo-form";
import { TodoList } from "@/components/dashboard/todo-list";
import type { Todo, Profile } from "@/lib/types";

export default async function TodosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: todos } = await supabase
    .from("todos")
    .select("*, profiles:added_by(display_name), rooms(name)")
    .order("created_at", { ascending: false });

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name");

  const { data: rooms } = await supabase
    .from("rooms")
    .select("id, name")
    .order("display_order");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Airbnb Readiness Todos</h1>

      <AddTodoForm rooms={rooms ?? []} />

      <TodoList
        todos={(todos as Todo[]) ?? []}
        userId={user!.id}
        profiles={(profiles as Pick<Profile, "id" | "display_name">[]) ?? []}
      />
    </div>
  );
}
