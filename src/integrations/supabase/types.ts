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
      content_events: {
        Row: {
          content_id: string
          created_at: string
          detail: Json
          id: string
          level: string
          message: string
          stage: string
        }
        Insert: {
          content_id: string
          created_at?: string
          detail?: Json
          id?: string
          level?: string
          message: string
          stage: string
        }
        Update: {
          content_id?: string
          created_at?: string
          detail?: Json
          id?: string
          level?: string
          message?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_events_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          approved_at: string | null
          automation_error: string | null
          automation_run_id: string | null
          automation_status: string
          body: string | null
          brief: string | null
          channel: string
          created_at: string
          dispatched_at: string | null
          format: string
          id: string
          owner: string | null
          partner_id: string | null
          published_at: string | null
          scheduled_for: string | null
          spec: Json
          status: string
          tags: string[]
          title: string
          topic: string | null
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          automation_error?: string | null
          automation_run_id?: string | null
          automation_status?: string
          body?: string | null
          brief?: string | null
          channel?: string
          created_at?: string
          dispatched_at?: string | null
          format?: string
          id?: string
          owner?: string | null
          partner_id?: string | null
          published_at?: string | null
          scheduled_for?: string | null
          spec?: Json
          status?: string
          tags?: string[]
          title: string
          topic?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          automation_error?: string | null
          automation_run_id?: string | null
          automation_status?: string
          body?: string | null
          brief?: string | null
          channel?: string
          created_at?: string
          dispatched_at?: string | null
          format?: string
          id?: string
          owner?: string | null
          partner_id?: string | null
          published_at?: string | null
          scheduled_for?: string | null
          spec?: Json
          status?: string
          tags?: string[]
          title?: string
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_items_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      engine_access: {
        Row: {
          activated_at: string | null
          auth_user_id: string | null
          contact_name: string | null
          created_at: string
          email: string
          id: string
          invited_at: string | null
          notes: string | null
          partner_id: string
          role: string
          status: string
          updated_at: string
        }
        Insert: {
          activated_at?: string | null
          auth_user_id?: string | null
          contact_name?: string | null
          created_at?: string
          email: string
          id?: string
          invited_at?: string | null
          notes?: string | null
          partner_id: string
          role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          auth_user_id?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_at?: string | null
          notes?: string | null
          partner_id?: string
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "engine_access_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      engine_events: {
        Row: {
          created_at: string
          detail: Json
          id: string
          lead_id: string | null
          level: string
          message: string
          partner_id: string | null
          stage: string
        }
        Insert: {
          created_at?: string
          detail?: Json
          id?: string
          lead_id?: string | null
          level?: string
          message?: string
          partner_id?: string | null
          stage?: string
        }
        Update: {
          created_at?: string
          detail?: Json
          id?: string
          lead_id?: string | null
          level?: string
          message?: string
          partner_id?: string | null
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
          {
            foreignKeyName: "engine_events_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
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
          partner_id: string | null
          provider: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          credentials?: Json
          id?: string
          kind: string
          partner_id?: string | null
          provider: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          credentials?: Json
          id?: string
          kind?: string
          partner_id?: string | null
          provider?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_credentials_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      integrations: {
        Row: {
          config: Json
          created_at: string
          id: string
          kind: string
          label: string
          last_error: string | null
          partner_id: string | null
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
          partner_id?: string | null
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
          partner_id?: string | null
          provider?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integrations_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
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
          partner_id: string | null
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
          partner_id?: string | null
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
          partner_id?: string | null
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
        Relationships: [
          {
            foreignKeyName: "leads_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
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
          goals: string[]
          id: string
          is_internal: boolean
          management_mode: string
          monthly_infra_cost: number
          monthly_leads: string | null
          name: string
          notes: string | null
          onboarded_at: string | null
          onboarding_stage: string
          plan: string
          plan_price: number
          priorities: string[]
          sector: string | null
          slug: string
          status: string
          strike_baseline: number
          team_size: string | null
          updated_at: string
          website: string | null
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
          goals?: string[]
          id?: string
          is_internal?: boolean
          management_mode?: string
          monthly_infra_cost?: number
          monthly_leads?: string | null
          name: string
          notes?: string | null
          onboarded_at?: string | null
          onboarding_stage?: string
          plan?: string
          plan_price?: number
          priorities?: string[]
          sector?: string | null
          slug: string
          status?: string
          strike_baseline?: number
          team_size?: string | null
          updated_at?: string
          website?: string | null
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
          goals?: string[]
          id?: string
          is_internal?: boolean
          management_mode?: string
          monthly_infra_cost?: number
          monthly_leads?: string | null
          name?: string
          notes?: string | null
          onboarded_at?: string | null
          onboarding_stage?: string
          plan?: string
          plan_price?: number
          priorities?: string[]
          sector?: string | null
          slug?: string
          status?: string
          strike_baseline?: number
          team_size?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      payment_schedules: {
        Row: {
          amount: number
          cadence: string
          created_at: string
          currency: string
          declared_at: string | null
          due_date: string | null
          id: string
          kind: string
          label: string
          method: string | null
          notes: string | null
          paid_at: string | null
          partner_id: string
          period: string | null
          reference: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount?: number
          cadence?: string
          created_at?: string
          currency?: string
          declared_at?: string | null
          due_date?: string | null
          id?: string
          kind?: string
          label?: string
          method?: string | null
          notes?: string | null
          paid_at?: string | null
          partner_id: string
          period?: string | null
          reference?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          cadence?: string
          created_at?: string
          currency?: string
          declared_at?: string | null
          due_date?: string | null
          id?: string
          kind?: string
          label?: string
          method?: string | null
          notes?: string | null
          paid_at?: string | null
          partner_id?: string
          period?: string | null
          reference?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_schedules_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          job_title: string | null
          partner_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          job_title?: string | null
          partner_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          partner_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      prospects: {
        Row: {
          business_line: string
          company: string | null
          contact_name: string | null
          country: string | null
          created_at: string
          email: string | null
          engagement_type: string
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
          service_interest: string | null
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
          engagement_type?: string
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
          service_interest?: string | null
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
          engagement_type?: string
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
          service_interest?: string | null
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
      service_requests: {
        Row: {
          budget: number
          created_at: string
          currency: string
          details: string | null
          engagement_id: string | null
          id: string
          notes: string | null
          partner_id: string | null
          requester_email: string | null
          requester_name: string | null
          service: string
          status: string
          title: string
          updated_at: string
          urgency: string
        }
        Insert: {
          budget?: number
          created_at?: string
          currency?: string
          details?: string | null
          engagement_id?: string | null
          id?: string
          notes?: string | null
          partner_id?: string | null
          requester_email?: string | null
          requester_name?: string | null
          service?: string
          status?: string
          title: string
          updated_at?: string
          urgency?: string
        }
        Update: {
          budget?: number
          created_at?: string
          currency?: string
          details?: string | null
          engagement_id?: string | null
          id?: string
          notes?: string | null
          partner_id?: string | null
          requester_email?: string | null
          requester_name?: string | null
          service?: string
          status?: string
          title?: string
          updated_at?: string
          urgency?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_engagement_id_fkey"
            columns: ["engagement_id"]
            isOneToOne: false
            referencedRelation: "service_engagements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      store_services: {
        Row: {
          active: boolean
          category: string | null
          condition: string | null
          created_at: string
          currency: string
          delivery_time: string | null
          description: string | null
          id: string
          image_url: string | null
          images: string[]
          kind: string
          price: number
          sort: number
          stock: number | null
          store_id: string
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          category?: string | null
          condition?: string | null
          created_at?: string
          currency?: string
          delivery_time?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          images?: string[]
          kind?: string
          price?: number
          sort?: number
          stock?: number | null
          store_id: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string | null
          condition?: string | null
          created_at?: string
          currency?: string
          delivery_time?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          images?: string[]
          kind?: string
          price?: number
          sort?: number
          stock?: number | null
          store_id?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_services_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "storefronts"
            referencedColumns: ["id"]
          },
        ]
      }
      storefronts: {
        Row: {
          accent: string
          avatar_url: string | null
          background_url: string | null
          bio: string | null
          card_style: string
          created_at: string
          display_name: string
          handle: string
          id: string
          location: string | null
          music_autoplay: boolean
          music_url: string | null
          published: boolean
          tagline: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          accent?: string
          avatar_url?: string | null
          background_url?: string | null
          bio?: string | null
          card_style?: string
          created_at?: string
          display_name: string
          handle: string
          id?: string
          location?: string | null
          music_autoplay?: boolean
          music_url?: string | null
          published?: boolean
          tagline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accent?: string
          avatar_url?: string | null
          background_url?: string | null
          bio?: string | null
          card_style?: string
          created_at?: string
          display_name?: string
          handle?: string
          id?: string
          location?: string | null
          music_autoplay?: boolean
          music_url?: string | null
          published?: boolean
          tagline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_partner_id: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "partner_operator" | "partner_viewer"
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
    Enums: {
      app_role: ["admin", "partner_operator", "partner_viewer"],
    },
  },
} as const
