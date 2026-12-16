export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ai_materials: {
        Row: {
          content: string
          created_at: string
          disciplina_id: string
          id: string
          kind: string
          topico_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          disciplina_id: string
          id?: string
          kind: string
          topico_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          disciplina_id?: string
          id?: string
          kind?: string
          topico_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      caderno_erros: {
        Row: {
          created_at: string
          disciplina_id: string
          id: string
          origem: string
          questao: NonNullable<Json>
          resolvida: boolean
          resposta: string | null
          topico_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disciplina_id: string
          id?: string
          origem: string
          questao: NonNullable<Json>
          resolvida?: boolean
          resposta?: string | null
          topico_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          disciplina_id?: string
          id?: string
          origem?: string
          questao?: NonNullable<Json>
          resolvida?: boolean
          resposta?: string | null
          topico_id?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          created_at: string
          id: string
          parts: NonNullable<Json>
          role: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role: string
          thread_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      controle_itens: {
        Row: {
          created_at: string
          data: string | null
          id: string
          local: string | null
          notas: string | null
          status: string
          tipo: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: string | null
          id?: string
          local?: string | null
          notas?: string | null
          status?: string
          tipo: string
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: string | null
          id?: string
          local?: string | null
          notas?: string | null
          status?: string
          tipo?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_briefings: {
        Row: {
          briefing_date: string
          content: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          briefing_date: string
          content: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          briefing_date?: string
          content?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      discipline_skips: {
        Row: {
          consecutive_skips: number
          created_at: string
          disciplina_id: string
          id: string
          last_skipped_at: string | null
          skip_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_skips?: number
          created_at?: string
          disciplina_id: string
          id?: string
          last_skipped_at?: string | null
          skip_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          consecutive_skips?: number
          created_at?: string
          disciplina_id?: string
          id?: string
          last_skipped_at?: string | null
          skip_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lancamentos: {
        Row: {
          acertos: number
          created_at: string
          data: string
          disciplina_id: string
          id: string
          minutos: number
          quantidade: number
          topico_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acertos: number
          created_at?: string
          data: string
          disciplina_id: string
          id?: string
          minutos?: number
          quantidade: number
          topico_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          acertos?: number
          created_at?: string
          data?: string
          disciplina_id?: string
          id?: string
          minutos?: number
          quantidade?: number
          topico_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      material_links: {
        Row: {
          created_at: string
          disciplina_id: string
          id: string
          topico_id: string
          updated_at: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disciplina_id: string
          id?: string
          topico_id: string
          updated_at?: string
          url: string
          user_id: string
        }
        Update: {
          created_at?: string
          disciplina_id?: string
          id?: string
          topico_id?: string
          updated_at?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          cpf: string | null
          created_at: string
          date_of_birth: string | null
          email: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cpf?: string | null
          created_at?: string
          date_of_birth?: string | null
          email: string
          full_name?: string
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          cpf?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      redacoes: {
        Row: {
          criado_em: string
          feedback_json: Json | null
          id: string
          nota: number | null
          tema: string
          texto: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          feedback_json?: Json | null
          id?: string
          nota?: number | null
          tema: string
          texto: string
          updated_at?: string
          user_id: string
        }
        Update: {
          criado_em?: string
          feedback_json?: Json | null
          id?: string
          nota?: number | null
          tema?: string
          texto?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      simulados: {
        Row: {
          created_at: string
          finalizado_em: string | null
          id: string
          iniciado_em: string
          nota_final: number | null
          nota_objetiva: number | null
          questoes: NonNullable<Json>
          redacao_feedback: Json | null
          redacao_nota: number | null
          redacao_tema: string | null
          redacao_texto: string | null
          respostas: NonNullable<Json>
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finalizado_em?: string | null
          id?: string
          iniciado_em?: string
          nota_final?: number | null
          nota_objetiva?: number | null
          questoes?: NonNullable<Json>
          redacao_feedback?: Json | null
          redacao_nota?: number | null
          redacao_tema?: string | null
          redacao_texto?: string | null
          respostas?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          finalizado_em?: string | null
          id?: string
          iniciado_em?: string
          nota_final?: number | null
          nota_objetiva?: number | null
          questoes?: NonNullable<Json>
          redacao_feedback?: Json | null
          redacao_nota?: number | null
          redacao_tema?: string | null
          redacao_texto?: string | null
          respostas?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          created_at: string
          id: string
          settings: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          settings?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          settings?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_ranking_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          dias_ativos: number
          full_name: string
          pct_acertos: number
          total_acertos: number
          total_minutos: number
          total_questoes: number
          user_id: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
