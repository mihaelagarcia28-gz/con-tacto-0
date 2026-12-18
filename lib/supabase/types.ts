// Tipos de la base de datos. Cuando tengas el proyecto de Supabase enlazado puedes
// regenerarlos con: npx supabase gen types typescript --linked > lib/supabase/types.ts
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type Tabla<Row, Insert, Update = Partial<Insert>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type Profile = {
  id: string
  alias: string
  country_code: string | null
  city: string | null
  adult_confirmed_at: string
  health_consent_at: string
  role: 'usuaria' | 'moderadora'
  relationship_mode: 'ruptura' | 'pareja'
  created_at: string
}
export type Reason = { id: string; user_id: string; body: string; created_at: string }
export type Streak = {
  id: string
  user_id: string
  started_at: string
  ended_at: string | null
  created_at: string
}
export type Relapse = {
  id: string
  user_id: string
  streak_id: string | null
  streak_days: number
  occurred_at: string
  what_happened: string | null
  trigger: string | null
  feeling: string | null
  created_at: string
}
export type SosSession = {
  id: string
  user_id: string
  emotion: string | null
  alternative_action: string | null
  still_wants_to_write: 'si' | 'no' | 'no_se' | null
  created_at: string
}
export type JournalEntry = {
  id: string
  user_id: string
  urge: number
  emotion: string | null
  trigger: string | null
  note: string | null
  created_at: string
}
export type PrivateLetter = {
  id: string
  user_id: string
  body: string
  created_at: string
  updated_at: string
}

export type DailyCheckin = {
  user_id: string
  day: string
  mood: number | null
  urge: number | null
  relation: 'bueno' | 'regular' | 'malo' | 'sin_contacto' | null
  note: string | null
  updated_at: string
}
export type RouteProgress = { user_id: string; day: number; completed_on: string; answer: string | null; created_at: string }
export type GardenFlower = {
  id: string
  user_id: string
  kind: 'respira' | 'sos' | 'ruta' | 'mision'
  stage: 'brote' | 'flor'
  created_at: string
}
export type Mission = { user_id: string; key: string; done_at: string }
export type IfThenPlan = {
  id: string
  user_id: string
  situation: string
  plan: string
  relapse_id: string | null
  created_at: string
}
export type NoteToSelf = { id: string; user_id: string; body: string; created_at: string }
export type BalanceMoment = {
  id: string
  user_id: string
  body: string
  direction: 'recibido' | 'dado'
  effect: 'suma' | 'resta'
  weight: number
  happened_on: string | null
  written_mood: number | null
  written_urge: number | null
  has_judgement: boolean
  created_at: string
}

type ConDefaults<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

export type Database = {
  public: {
    Tables: {
      profiles: Tabla<
        Profile,
        ConDefaults<Omit<Profile, 'role' | 'relationship_mode'>, 'country_code' | 'city' | 'created_at'>,
        Partial<Pick<Profile, 'alias' | 'country_code' | 'city' | 'relationship_mode'>>
      >
      reasons: Tabla<Reason, ConDefaults<Reason, 'id' | 'user_id' | 'created_at'>>
      streaks: Tabla<Streak, ConDefaults<Streak, 'id' | 'user_id' | 'started_at' | 'ended_at' | 'created_at'>>
      relapses: Tabla<Relapse, never, never>
      sos_sessions: Tabla<
        SosSession,
        ConDefaults<SosSession, 'id' | 'user_id' | 'created_at' | 'emotion' | 'alternative_action' | 'still_wants_to_write'>
      >
      journal_entries: Tabla<
        JournalEntry,
        ConDefaults<JournalEntry, 'id' | 'user_id' | 'created_at' | 'emotion' | 'trigger' | 'note'>
      >
      private_letters: Tabla<
        PrivateLetter,
        ConDefaults<PrivateLetter, 'id' | 'user_id' | 'created_at' | 'updated_at'>
      >
      daily_checkins: Tabla<
        DailyCheckin,
        ConDefaults<DailyCheckin, 'user_id' | 'mood' | 'urge' | 'relation' | 'note' | 'updated_at'>
      >
      route_progress: Tabla<RouteProgress, never, never>
      garden_flowers: Tabla<GardenFlower, ConDefaults<GardenFlower, 'id' | 'user_id' | 'stage' | 'created_at'>>
      missions: Tabla<Mission, ConDefaults<Mission, 'user_id' | 'done_at'>>
      if_then_plans: Tabla<IfThenPlan, ConDefaults<IfThenPlan, 'id' | 'user_id' | 'relapse_id' | 'created_at'>>
      notes_to_self: Tabla<NoteToSelf, ConDefaults<NoteToSelf, 'id' | 'user_id' | 'created_at'>>
      balance_moments: Tabla<
        BalanceMoment,
        ConDefaults<
          BalanceMoment,
          'id' | 'user_id' | 'weight' | 'happened_on' | 'written_mood' | 'written_urge' | 'has_judgement' | 'created_at'
        >
      >
    }
    Views: { [_ in never]: never }
    Functions: {
      start_streak: { Args: { p_started_at?: string }; Returns: Streak }
      register_relapse: {
        Args: { p_what_happened?: string | null; p_trigger?: string | null; p_feeling?: string | null }
        Returns: Relapse
      }
      delete_my_account: { Args: Record<string, never>; Returns: undefined }
      complete_route_day: { Args: { p_day: number; p_local_date: string; p_answer?: string | null }; Returns: RouteProgress }
      register_relapse_with_plan: {
        Args: {
          p_what_happened?: string | null
          p_trigger?: string | null
          p_feeling?: string | null
          p_situation?: string | null
          p_plan?: string | null
        }
        Returns: Relapse
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
