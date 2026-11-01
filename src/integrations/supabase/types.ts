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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      business_milestones: {
        Row: {
          category: string
          completed_at: string | null
          cost: number
          created_at: string
          currency: string
          detail: string | null
          due_date: string | null
          id: string
          provider: string | null
          sort: number
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          completed_at?: string | null
          cost?: number
          created_at?: string
          currency?: string
          detail?: string | null
          due_date?: string | null
          id?: string
          provider?: string | null
          sort?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          completed_at?: string | null
          cost?: number
          created_at?: string
          currency?: string
          detail?: string | null
          due_date?: string | null
          id?: string
          provider?: string | null
          sort?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      engine_events: {
        Row: {
          created_at: string
          detail: Json
          id: string
          lead_id: string | null
          level: string
          message: string
          stage: string
        }
        Insert: {
          created_at?: string
          detail?: Json
          id?: string
          lead_id?: string | null
          level?: string
          message?: string
          stage?: string
        }
        Update: {
          created_at?: string
          detail?: Json
          id?: string
          lead_id?: string | null
          level?: string
          message?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "engine_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      engine_settings: {
        Row: {
          created_at: string
          id: string
          messaging: Json
          routing: Json
          thresholds: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          messaging?: Json
          routing?: Json
          thresholds?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          messaging?: Json
          routing?: Json
          thresholds?: Json
          updated_at?: string
        }
        Relationships: []
      }
      integration_credentials: {
        Row: {
          created_at: string
          credentials: Json
          id: string
          kind: string
          provider: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          credentials?: Json
          id?: string
          kind: string
          provider: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          credentials?: Json
          id?: string
          kind?: string
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      integrations: {
        Row: {
          config: Json
          created_at: string
          id: string
          kind: string
          label: string
          last_error: string | null
          provider: string
          status: string
          updated_at: string
        }
        Insert: {
          config?: Json
          created_at?: string
          id?: string
          kind: string
          label?: string
          last_error?: string | null
          provider: string
          status?: string
          updated_at?: string
        }
        Update: {
          config?: Json
          created_at?: string
          id?: string
          kind?: string
          label?: string
          last_error?: string | null
          provider?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          channel: string
          company: string | null
          contact_name: string | null
          created_at: string
          delivered_at: string | null
          email: string | null
          id: string
          listing_id: string | null
          owner_user_id: string | null
          payload: Json
          phone: string | null
          reasoning: Json
          routed_to: string | null
          score: number
          source: string | null
          status: string
          store_id: string | null
          tier: number
          updated_at: string
        }
        Insert: {
          channel?: string
          company?: string | null
          contact_name?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string | null
          id?: string
          listing_id?: string | null
          owner_user_id?: string | null
          payload?: Json
          phone?: string | null
          reasoning?: Json
          routed_to?: string | null
          score?: number
          source?: string | null
          status?: string
          store_id?: string | null
          tier?: number
          updated_at?: string
        }
        Update: {
          channel?: string
          company?: string | null
          contact_name?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string | null
          id?: string
          listing_id?: string | null
          owner_user_id?: string | null
          payload?: Json
          phone?: string | null
          reasoning?: Json
          routed_to?: string | null
          score?: number
          source?: string | null
          status?: string
          store_id?: string | null
          tier?: number
          updated_at?: string
        }
        Relationships: []
      }
      onboarding_tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          detail: string | null
          due_date: string | null
          id: string
          partner_id: string
          phase: string
          sort: number
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          detail?: string | null
          due_date?: string | null
          id?: string
          partner_id: string
          phase?: string
          sort?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          detail?: string | null
          due_date?: string | null
          id?: string
          partner_id?: string
          phase?: string
          sort?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_tasks_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_revenue: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          partner_id: string
          period: string
          revenue: number
          settled: boolean
          settled_at: string | null
          source: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          partner_id: string
          period: string
          revenue?: number
          settled?: boolean
          settled_at?: string | null
          source?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          partner_id?: string
          period?: string
          revenue?: number
          settled?: boolean
          settled_at?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_revenue_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          audit_months: number
          baseline_locked_at: string | null
          contact_email: string | null
          contact_name: string | null
          created_at: string
          currency: string
          deployment_cost: number
          equity_rate: number
          id: string
          management_mode: string
          monthly_infra_cost: number
          name: string
          notes: string | null
          plan: string
          plan_price: number
          sector: string | null
          slug: string
          status: string
          strike_baseline: number
          updated_at: string
        }
        Insert: {
          audit_months?: number
          baseline_locked_at?: string | null
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          currency?: string
          deployment_cost?: number
          equity_rate?: number
          id?: string
          management_mode?: string
          monthly_infra_cost?: number
          name: string
          notes?: string | null
          plan?: string
          plan_price?: number
          sector?: string | null
          slug: string
          status?: string
          strike_baseline?: number
          updated_at?: string
        }
        Update: {
          audit_months?: number
          baseline_locked_at?: string | null
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          currency?: string
          deployment_cost?: number
          equity_rate?: number
          id?: string
          management_mode?: string
          monthly_infra_cost?: number
          name?: string
          notes?: string | null
          plan?: string
          plan_price?: number
          sector?: string | null
          slug?: string
          status?: string
          strike_baseline?: number
          updated_at?: string
        }
        Relationships: []
      }
      prospects: {
        Row: {
          business_line: string
          company: string | null
          contact_name: string | null
          country: string | null
          created_at: string
          email: string | null
          id: string
          interest_plan: string
          lead_id: string | null
          next_action: string | null
          next_action_at: string | null
          notes: string | null
          owner: string | null
          partner_id: string | null
          phone: string | null
          sector: string | null
          source: string
          stage: string
          updated_at: string
        }
        Insert: {
          business_line?: string
          company?: string | null
          contact_name?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          interest_plan?: string
          lead_id?: string | null
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          owner?: string | null
          partner_id?: string | null
          phone?: string | null
          sector?: string | null
          source?: string
          stage?: string
          updated_at?: string
        }
        Update: {
          business_line?: string
          company?: string | null
          contact_name?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          interest_plan?: string
          lead_id?: string | null
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          owner?: string | null
          partner_id?: string | null
          phone?: string | null
          sector?: string | null
          source?: string
          stage?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospects_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      service_engagements: {
        Row: {
          billing_model: string
          client_name: string
          contact_email: string | null
          contact_name: string | null
          contract_value: number
          created_at: string
          currency: string
          end_date: string | null
          id: string
          notes: string | null
          owner: string | null
          prospect_id: string | null
          recurring_amount: number
          service: string
          start_date: string | null
          status: string
          updated_at: string
        }
        Insert: {
          billing_model?: string
          client_name: string
          contact_email?: string | null
          contact_name?: string | null
          contract_value?: number
          created_at?: string
          currency?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          owner?: string | null
          prospect_id?: string | null
          recurring_amount?: number
          service?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          billing_model?: string
          client_name?: string
          contact_email?: string | null
          contact_name?: string | null
          contract_value?: number
          created_at?: string
          currency?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          owner?: string | null
          prospect_id?: string | null
          recurring_amount?: number
          service?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_engagements_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      service_payments: {
        Row: {
          amount: number
          created_at: string
          due_date: string | null
          engagement_id: string
          id: string
          label: string
          notes: string | null
          paid: boolean
          paid_at: string | null
          updated_at: string
        }
        Insert: {
          amount?: number
          created_at?: string
          due_date?: string | null
          engagement_id: string
          id?: string
          label?: string
          notes?: string | null
          paid?: boolean
          paid_at?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string | null
          engagement_id?: string
          id?: string
          label?: string
          notes?: string | null
          paid?: boolean
          paid_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_payments_engagement_id_fkey"
            columns: ["engagement_id"]
            isOneToOne: false
            referencedRelation: "service_engagements"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
