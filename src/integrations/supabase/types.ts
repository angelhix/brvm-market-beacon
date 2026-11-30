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
      portfolio_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          expires_at: string
          id: string
          invited_by: string
          portfolio_id: string
          token: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invited_by: string
          portfolio_id: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invited_by?: string
          portfolio_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_invitations_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_members: {
        Row: {
          created_at: string
          email: string
          id: string
          portfolio_id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string
          id?: string
          portfolio_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          portfolio_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_members_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolios: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      proposal_approvals: {
        Row: {
          created_at: string
          proposal_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          proposal_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          proposal_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_approvals_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "purchase_proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_proposals: {
        Row: {
          created_at: string
          description: string
          executed_at: string | null
          fees: number
          id: string
          portfolio_id: string
          proposed_by: string
          purchase_price: number
          quantity: number
          status: string
          symbol: string
          target_price: number
          trade_date: string
        }
        Insert: {
          created_at?: string
          description?: string
          executed_at?: string | null
          fees?: number
          id?: string
          portfolio_id: string
          proposed_by: string
          purchase_price: number
          quantity: number
          status?: string
          symbol: string
          target_price: number
          trade_date?: string
        }
        Update: {
          created_at?: string
          description?: string
          executed_at?: string | null
          fees?: number
          id?: string
          portfolio_id?: string
          proposed_by?: string
          purchase_price?: number
          quantity?: number
          status?: string
          symbol?: string
          target_price?: number
          trade_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_proposals_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          description: string
          fees: number
          id: string
          kind: string
          portfolio_id: string | null
          price: number
          quantity: number
          symbol: string | null
          target_price: number
          trade_date: string
          user_id: string
        }
        Insert: {
          amount?: number
          created_at?: string
          description?: string
          fees?: number
          id?: string
          kind: string
          portfolio_id?: string | null
          price?: number
          quantity?: number
          symbol?: string | null
          target_price?: number
          trade_date?: string
          user_id?: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          fees?: number
          id?: string
          kind?: string
          portfolio_id?: string | null
          price?: number
          quantity?: number
          symbol?: string | null
          target_price?: number
          trade_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_portfolio_invitation: {
        Args: { _token: string }
        Returns: {
          created_at: string
          email: string
          id: string
          portfolio_id: string
          role: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "portfolio_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      add_portfolio_member: {
        Args: { _email: string; _portfolio_id: string }
        Returns: {
          created_at: string
          email: string
          id: string
          portfolio_id: string
          role: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "portfolio_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      approve_purchase_proposal: {
        Args: { _proposal_id: string }
        Returns: {
          created_at: string
          description: string
          executed_at: string | null
          fees: number
          id: string
          portfolio_id: string
          proposed_by: string
          purchase_price: number
          quantity: number
          status: string
          symbol: string
          target_price: number
          trade_date: string
        }
        SetofOptions: {
          from: "*"
          to: "purchase_proposals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_portfolio: {
        Args: { _name: string }
        Returns: {
          created_at: string
          created_by: string
          id: string
          name: string
        }
        SetofOptions: {
          from: "*"
          to: "portfolios"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_portfolio_invitation: {
        Args: { _portfolio_id: string }
        Returns: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          expires_at: string
          id: string
          invited_by: string
          portfolio_id: string
          token: string
        }
        SetofOptions: {
          from: "*"
          to: "portfolio_invitations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_purchase_proposal: {
        Args: {
          _description: string
          _fees: number
          _portfolio_id: string
          _purchase_price: number
          _quantity: number
          _symbol: string
          _target_price: number
          _trade_date: string
        }
        Returns: {
          created_at: string
          description: string
          executed_at: string | null
          fees: number
          id: string
          portfolio_id: string
          proposed_by: string
          purchase_price: number
          quantity: number
          status: string
          symbol: string
          target_price: number
          trade_date: string
        }
        SetofOptions: {
          from: "*"
          to: "purchase_proposals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      is_portfolio_member: { Args: { _portfolio_id: string }; Returns: boolean }
      is_portfolio_owner: { Args: { _portfolio_id: string }; Returns: boolean }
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
