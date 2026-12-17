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

type ConDefaults<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

export type Database = {
  public: {
    Tables: {
      profiles: Tabla<
        Profile,
        ConDefaults<Omit<Profile, 'role'>, 'country_code' | 'city' | 'created_at'>,
        Partial<Pick<Profile, 'alias' | 'country_code' | 'city'>>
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
    }
    Views: { [_ in never]: never }
    Functions: {
      start_streak: { Args: { p_started_at?: string }; Returns: Streak }
      register_relapse: {
        Args: { p_what_happened?: string | null; p_trigger?: string | null; p_feeling?: string | null }
        Returns: Relapse
      }
      delete_my_account: { Args: Record<string, never>; Returns: undefined }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
