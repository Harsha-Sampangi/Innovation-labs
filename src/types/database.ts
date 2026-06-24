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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity: string
          created_at: string
          id: string
          metadata: Json | null
          project_id: string
          user_id: string | null
        }
        Insert: {
          activity: string
          created_at?: string
          id?: string
          metadata?: Json | null
          project_id: string
          user_id?: string | null
        }
        Update: {
          activity?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          project_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
          subject: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
          subject?: string
        }
        Relationships: []
      }
      deliverables: {
        Row: {
          created_at: string
          description: string | null
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          project_id: string
          title: string
          uploaded_by: string | null
          version: string
          visibility: Database["public"]["Enums"]["deliverable_visibility"]
        }
        Insert: {
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          project_id: string
          title: string
          uploaded_by?: string | null
          version?: string
          visibility?: Database["public"]["Enums"]["deliverable_visibility"]
        }
        Update: {
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          project_id?: string
          title?: string
          uploaded_by?: string | null
          version?: string
          visibility?: Database["public"]["Enums"]["deliverable_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "deliverables_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverables_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          category: Database["public"]["Enums"]["project_category"]
          college_name: string | null
          converted_to_project_id: string | null
          converted_to_student_id: string | null
          created_at: string
          custom_category: string | null
          description: string | null
          email: string
          follow_up_date: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          project_type: Database["public"]["Enums"]["project_type"]
          status: Database["public"]["Enums"]["lead_status"]
          updated_at: string
        }
        Insert: {
          category: Database["public"]["Enums"]["project_category"]
          college_name?: string | null
          converted_to_project_id?: string | null
          converted_to_student_id?: string | null
          created_at?: string
          custom_category?: string | null
          description?: string | null
          email: string
          follow_up_date?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          project_type: Database["public"]["Enums"]["project_type"]
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["project_category"]
          college_name?: string | null
          converted_to_project_id?: string | null
          converted_to_student_id?: string | null
          created_at?: string
          custom_category?: string | null
          description?: string | null
          email?: string
          follow_up_date?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          project_type?: Database["public"]["Enums"]["project_type"]
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_converted_to_project_id_fkey"
            columns: ["converted_to_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_converted_to_student_id_fkey"
            columns: ["converted_to_student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: Json | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          project_id: string
          sender_id: string
        }
        Insert: {
          attachments?: Json | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          project_id: string
          sender_id: string
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          project_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          completed_at: string | null
          created_at: string
          description: string | null
          id: string
          order_index: number
          project_id: string
          status: Database["public"]["Enums"]["milestone_status"]
          title: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          project_id: string
          status?: Database["public"]["Enums"]["milestone_status"]
          title: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          project_id?: string
          status?: Database["public"]["Enums"]["milestone_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          title: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          notes: string | null
          paid_at: string | null
          payment_type: Database["public"]["Enums"]["payment_type"]
          project_id: string
          quotation_id: string | null
          receipt_url: string | null
          status: Database["public"]["Enums"]["payment_status"]
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          payment_type: Database["public"]["Enums"]["payment_type"]
          project_id: string
          quotation_id?: string | null
          receipt_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          payment_type?: Database["public"]["Enums"]["payment_type"]
          project_id?: string
          quotation_id?: string | null
          receipt_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          billing_settings: Json
          communication_settings: Json
          created_at: string
          id: number
          integrations_settings: Json
          lead_settings: Json
          organization_settings: Json
          team_role_settings: Json
          updated_at: string
          updated_by: string | null
          workflow_settings: Json
        }
        Insert: {
          billing_settings?: Json
          communication_settings?: Json
          created_at?: string
          id: number
          integrations_settings?: Json
          lead_settings?: Json
          organization_settings?: Json
          team_role_settings?: Json
          updated_at?: string
          updated_by?: string | null
          workflow_settings?: Json
        }
        Update: {
          billing_settings?: Json
          communication_settings?: Json
          created_at?: string
          id?: number
          integrations_settings?: Json
          lead_settings?: Json
          organization_settings?: Json
          team_role_settings?: Json
          updated_at?: string
          updated_by?: string | null
          workflow_settings?: Json
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          college: string | null
          created_at: string
          email: string
          expertise: string[] | null
          id: string
          is_active: boolean
          name: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          college?: string | null
          created_at?: string
          email: string
          expertise?: string[] | null
          id: string
          is_active?: boolean
          name: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          college?: string | null
          created_at?: string
          email?: string
          expertise?: string[] | null
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          actual_delivery: string | null
          category: Database["public"]["Enums"]["project_category"]
          created_at: string
          description: string | null
          estimated_delivery: string | null
          id: string
          lead_id: string | null
          progress: number
          project_name: string
          project_type: Database["public"]["Enums"]["project_type"]
          status: Database["public"]["Enums"]["project_status"]
          student_id: string
          tech_stack: string[] | null
          updated_at: string
        }
        Insert: {
          actual_delivery?: string | null
          category: Database["public"]["Enums"]["project_category"]
          created_at?: string
          description?: string | null
          estimated_delivery?: string | null
          id?: string
          lead_id?: string | null
          progress?: number
          project_name: string
          project_type: Database["public"]["Enums"]["project_type"]
          status?: Database["public"]["Enums"]["project_status"]
          student_id: string
          tech_stack?: string[] | null
          updated_at?: string
        }
        Update: {
          actual_delivery?: string | null
          category?: Database["public"]["Enums"]["project_category"]
          created_at?: string
          description?: string | null
          estimated_delivery?: string | null
          id?: string
          lead_id?: string | null
          progress?: number
          project_name?: string
          project_type?: Database["public"]["Enums"]["project_type"]
          status?: Database["public"]["Enums"]["project_status"]
          student_id?: string
          tech_stack?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      quotations: {
        Row: {
          amount: number
          breakdown: Json | null
          created_at: string
          id: string
          notes: string | null
          project_id: string
          status: Database["public"]["Enums"]["quotation_status"]
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          amount: number
          breakdown?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          project_id: string
          status?: Database["public"]["Enums"]["quotation_status"]
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          amount?: number
          breakdown?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          project_id?: string
          status?: Database["public"]["Enums"]["quotation_status"]
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assignee_id: string | null
          created_at: string
          description: string | null
          id: string
          project_id: string
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        Insert: {
          assignee_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          project_id: string
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          project_id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      team_assignments: {
        Row: {
          assigned_at: string
          id: string
          project_id: string
          role: string
          user_id: string
        }
        Insert: {
          assigned_at?: string
          id?: string
          project_id: string
          role: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          id?: string
          project_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_assignments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_settings: {
        Row: {
          availability_note: string | null
          availability_status: string
          billing_preferences: Json
          created_at: string
          id: string
          notification_preferences: Json
          project_preferences: Json
          updated_at: string
          work_preferences: Json
        }
        Insert: {
          availability_note?: string | null
          availability_status?: string
          billing_preferences?: Json
          created_at?: string
          id: string
          notification_preferences?: Json
          project_preferences?: Json
          updated_at?: string
          work_preferences?: Json
        }
        Update: {
          availability_note?: string | null
          availability_status?: string
          billing_preferences?: Json
          created_at?: string
          id?: string
          notification_preferences?: Json
          project_preferences?: Json
          updated_at?: string
          work_preferences?: Json
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { p_user_id: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
      is_assigned_to_project: {
        Args: { p_project_id: string; p_user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      deliverable_visibility: "student" | "internal"
      lead_status:
        | "requirement_received"
        | "consultation_scheduled"
        | "quotation_sent"
        | "negotiation"
        | "approved"
        | "rejected"
      milestone_status: "pending" | "in_progress" | "completed" | "skipped"
      notification_type:
        | "project_update"
        | "quotation_update"
        | "payment_update"
        | "deliverable_upload"
        | "message_received"
        | "lead_update"
        | "general"
      payment_status: "pending" | "paid" | "overdue" | "refunded"
      payment_type: "advance" | "final" | "milestone" | "other"
      project_category:
        | "ai_ml"
        | "web_development"
        | "mobile_development"
        | "iot"
        | "cybersecurity"
        | "other"
      project_status:
        | "requirement_received"
        | "consultation"
        | "quotation_sent"
        | "negotiation"
        | "approved"
        | "planning"
        | "development"
        | "testing"
        | "documentation"
        | "delivery"
        | "completed"
        | "cancelled"
      project_type:
        | "mini_project"
        | "major_project"
        | "hackathon_project"
        | "custom_solution"
      quotation_status: "draft" | "sent" | "approved" | "rejected" | "revised"
      task_status: "pending" | "in_progress" | "completed"
      user_role: "student" | "admin" | "team_member" | "freelancer" | "super_admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      deliverable_visibility: ["student", "internal"],
      lead_status: [
        "requirement_received",
        "consultation_scheduled",
        "quotation_sent",
        "negotiation",
        "approved",
        "rejected",
      ],
      milestone_status: ["pending", "in_progress", "completed", "skipped"],
      notification_type: [
        "project_update",
        "quotation_update",
        "payment_update",
        "deliverable_upload",
        "message_received",
        "lead_update",
        "general",
      ],
      payment_status: ["pending", "paid", "overdue", "refunded"],
      payment_type: ["advance", "final", "milestone", "other"],
      project_category: [
        "ai_ml",
        "web_development",
        "mobile_development",
        "iot",
        "cybersecurity",
        "other",
      ],
      project_status: [
        "requirement_received",
        "consultation",
        "quotation_sent",
        "negotiation",
        "approved",
        "planning",
        "development",
        "testing",
        "documentation",
        "delivery",
        "completed",
        "cancelled",
      ],
      project_type: [
        "mini_project",
        "major_project",
        "hackathon_project",
        "custom_solution",
      ],
      quotation_status: ["draft", "sent", "approved", "rejected", "revised"],
      task_status: ["pending", "in_progress", "completed"],
      user_role: ["student", "admin", "team_member", "freelancer", "super_admin"],
    },
  },
} as const

// Custom type aliases added for convenience
export type Project = Database['public']['Tables']['projects']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type UserRole = Database['public']['Enums']['user_role'];
export type Milestone = Database['public']['Tables']['milestones']['Row'];
export type Deliverable = Database['public']['Tables']['deliverables']['Row'];
export type Quotation = Database['public']['Tables']['quotations']['Row'];
export type TeamAssignment = Database['public']['Tables']['team_assignments']['Row'];
export type Task = Database['public']['Tables']['tasks']['Row'];
export type TaskStatus = Database['public']['Enums']['task_status'];
export type Notification = Database['public']['Tables']['notifications']['Row'];
export type Lead = Database['public']['Tables']['leads']['Row'];
