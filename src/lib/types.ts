export type ChecklistType = "check_in" | "check_out";
export type CostCategory =
  | "materials"
  | "trades"
  | "furnishing"
  | "maintenance"
  | "utilities"
  | "other";
export type QuizResponseType = "purchase" | "diy" | "cosmetic" | "structural";
export type Priority = "low" | "medium" | "high";
export type TodoStatus = "todo" | "in_progress" | "done";
export type TodoCategory =
  | "purchase"
  | "diy"
  | "cosmetic"
  | "structural"
  | "admin"
  | "other";
export type TodoSource = "manual" | "quiz";

export interface Profile {
  id: string;
  display_name: string;
  family_name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Checklist {
  id: string;
  type: ChecklistType;
  items: ChecklistItem[];
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  image_url?: string;
}

export interface ChecklistCompletion {
  id: string;
  checklist_id: string;
  completed_by: string;
  type: ChecklistType;
  completed_items: CompletedItem[];
  notes: string | null;
  completed_at: string;
  // Joined
  profiles?: Profile;
}

export interface CompletedItem {
  item_id: string;
  completed: boolean;
  completed_at: string | null;
}

export interface Cost {
  id: string;
  added_by: string;
  amount: number;
  description: string;
  category: CostCategory;
  date_spent: string;
  created_at: string;
  // Joined
  profiles?: Profile;
}

export interface Room {
  id: string;
  name: string;
  description: string | null;
  display_order: number;
  created_at: string;
  room_photos?: RoomPhoto[];
}

export interface RoomPhoto {
  id: string;
  room_id: string;
  image_url: string;
  caption: string | null;
  display_order: number;
  created_at: string;
}

export interface QuizResponse {
  id: string;
  room_id: string;
  room_photo_id: string | null;
  submitted_by: string;
  description: string;
  type: QuizResponseType;
  priority: Priority;
  auto_created_todo_id: string | null;
  created_at: string;
  // Joined
  profiles?: Profile;
  rooms?: Room;
}

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  added_by: string;
  assigned_to: string | null;
  status: TodoStatus;
  priority: Priority;
  category: TodoCategory;
  source: TodoSource;
  quiz_response_id: string | null;
  room_id: string | null;
  completed_by: string | null;
  completed_at: string | null;
  created_at: string;
  // Joined
  profiles?: Profile;
  assigned_profile?: Profile;
  rooms?: Room;
}

// Supabase Database type helper
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      checklists: {
        Row: Checklist;
        Insert: Omit<Checklist, "id" | "created_at">;
        Update: Partial<Omit<Checklist, "id" | "created_at">>;
      };
      checklist_completions: {
        Row: ChecklistCompletion;
        Insert: Omit<ChecklistCompletion, "id" | "profiles">;
        Update: Partial<Omit<ChecklistCompletion, "id" | "profiles">>;
      };
      costs: {
        Row: Cost;
        Insert: Omit<Cost, "id" | "created_at" | "profiles">;
        Update: Partial<Omit<Cost, "id" | "created_at" | "profiles">>;
      };
      rooms: {
        Row: Room;
        Insert: Omit<Room, "id" | "created_at" | "room_photos">;
        Update: Partial<Omit<Room, "id" | "created_at" | "room_photos">>;
      };
      room_photos: {
        Row: RoomPhoto;
        Insert: Omit<RoomPhoto, "id" | "created_at">;
        Update: Partial<Omit<RoomPhoto, "id" | "created_at">>;
      };
      quiz_responses: {
        Row: QuizResponse;
        Insert: Omit<QuizResponse, "id" | "created_at" | "profiles" | "rooms">;
        Update: Partial<Omit<QuizResponse, "id" | "created_at" | "profiles" | "rooms">>;
      };
      todos: {
        Row: Todo;
        Insert: Omit<Todo, "id" | "created_at" | "profiles" | "assigned_profile" | "rooms">;
        Update: Partial<Omit<Todo, "id" | "created_at" | "profiles" | "assigned_profile" | "rooms">>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      checklist_type: ChecklistType;
      cost_category: CostCategory;
      quiz_response_type: QuizResponseType;
      priority: Priority;
      todo_status: TodoStatus;
      todo_category: TodoCategory;
      todo_source: TodoSource;
    };
  };
}
