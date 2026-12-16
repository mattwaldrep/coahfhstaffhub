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
      action_items: {
        Row: {
          assignee_id: string | null
          completed: boolean
          created_at: string
          created_by: string | null
          due_date: string | null
          google_task_id: string | null
          google_task_pushed_at: string | null
          google_task_pushed_by: string | null
          id: string
          meeting_id: string | null
          notes: string | null
          pco_workspace_id: string | null
          source_checklist_item_id: string | null
          source_event_id: string | null
          source_issue_external_id: string | null
          source_onboarding_task_id: string | null
          source_workflow_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          completed?: boolean
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          google_task_id?: string | null
          google_task_pushed_at?: string | null
          google_task_pushed_by?: string | null
          id?: string
          meeting_id?: string | null
          notes?: string | null
          pco_workspace_id?: string | null
          source_checklist_item_id?: string | null
          source_event_id?: string | null
          source_issue_external_id?: string | null
          source_onboarding_task_id?: string | null
          source_workflow_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          completed?: boolean
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          google_task_id?: string | null
          google_task_pushed_at?: string | null
          google_task_pushed_by?: string | null
          id?: string
          meeting_id?: string | null
          notes?: string | null
          pco_workspace_id?: string | null
          source_checklist_item_id?: string | null
          source_event_id?: string | null
          source_issue_external_id?: string | null
          source_onboarding_task_id?: string | null
          source_workflow_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "action_items_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_pco_workspace_id_fkey"
            columns: ["pco_workspace_id"]
            isOneToOne: false
            referencedRelation: "pco_calendar_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_items: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          meeting_id: string
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          position: number
          source: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_id: string
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          position?: number
          source?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_id?: string
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          position?: number
          source?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      budget_actuals: {
        Row: {
          amount: number
          category_id: string
          created_at: string
          fiscal_year: number
          id: string
          month: number
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category_id: string
          created_at?: string
          fiscal_year: number
          id?: string
          month: number
          notes?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          category_id?: string
          created_at?: string
          fiscal_year?: number
          id?: string
          month?: number
          notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_actuals_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "budget_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_categories: {
        Row: {
          account_code: string | null
          annual_budget: number
          classification: string
          created_at: string
          fiscal_year: number
          id: string
          is_below_the_line: boolean | null
          is_rollup: boolean | null
          kind: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_code?: never
          annual_budget?: number
          classification?: string
          created_at?: string
          fiscal_year: number
          id?: string
          is_below_the_line?: never
          is_rollup?: never
          kind?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          account_code?: never
          annual_budget?: number
          classification?: string
          created_at?: string
          fiscal_year?: number
          id?: string
          is_below_the_line?: never
          is_rollup?: never
          kind?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      budget_cycles: {
        Row: {
          closed_at: string | null
          created_at: string
          fiscal_year: number
          id: string
          opened_at: string | null
          rough_due_date: string | null
          sheet_link_target_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          fiscal_year: number
          id?: string
          opened_at?: string | null
          rough_due_date?: string | null
          sheet_link_target_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          fiscal_year?: number
          id?: string
          opened_at?: string | null
          rough_due_date?: string | null
          sheet_link_target_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      calendar_event_categories: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          action_note: string | null
          all_day: boolean
          category: string | null
          childcare_arranged: boolean
          childcare_needed: boolean
          church_covering: string | null
          class_series_id: string | null
          created_at: string
          created_by: string | null
          day_of_plan: string | null
          description: string | null
          end_at: string | null
          excluded_dates: string[]
          id: string
          leader_id: string | null
          leader_name: string | null
          leader_not_needed: boolean
          location: string | null
          mission_trip_id: string | null
          missions_team_needed: boolean
          multi_day_mode: string
          other_listings: string[]
          pco_registration: boolean
          pco_signup_id: string | null
          pco_signup_time_id: string | null
          pco_signup_url: string | null
          pco_synced_at: string | null
          readiness: Database["public"]["Enums"]["readiness"] | null
          recurrence_end_date: string | null
          room_approval_received: boolean
          room_needed: string | null
          room_not_needed: boolean
          room_request_submitted: boolean
          rrule: string | null
          social_ads: boolean
          start_at: string
          sub_calendar: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_note?: string | null
          all_day?: boolean
          category?: string | null
          childcare_arranged?: boolean
          childcare_needed?: boolean
          church_covering?: string | null
          class_series_id?: string | null
          created_at?: string
          created_by?: string | null
          day_of_plan?: string | null
          description?: string | null
          end_at?: string | null
          excluded_dates?: string[]
          id?: string
          leader_id?: string | null
          leader_name?: string | null
          leader_not_needed?: boolean
          location?: string | null
          mission_trip_id?: string | null
          missions_team_needed?: boolean
          multi_day_mode?: string
          other_listings?: string[]
          pco_registration?: boolean
          pco_signup_id?: string | null
          pco_signup_time_id?: string | null
          pco_signup_url?: string | null
          pco_synced_at?: string | null
          readiness?: Database["public"]["Enums"]["readiness"] | null
          recurrence_end_date?: string | null
          room_approval_received?: boolean
          room_needed?: string | null
          room_not_needed?: boolean
          room_request_submitted?: boolean
          rrule?: string | null
          social_ads?: boolean
          start_at: string
          sub_calendar?: string
          title: string
          updated_at?: string
        }
        Update: {
          action_note?: string | null
          all_day?: boolean
          category?: string | null
          childcare_arranged?: boolean
          childcare_needed?: boolean
          church_covering?: string | null
          class_series_id?: string | null
          created_at?: string
          created_by?: string | null
          day_of_plan?: string | null
          description?: string | null
          end_at?: string | null
          excluded_dates?: string[]
          id?: string
          leader_id?: string | null
          leader_name?: string | null
          leader_not_needed?: boolean
          location?: string | null
          mission_trip_id?: string | null
          missions_team_needed?: boolean
          multi_day_mode?: string
          other_listings?: string[]
          pco_registration?: boolean
          pco_signup_id?: string | null
          pco_signup_time_id?: string | null
          pco_signup_url?: string | null
          pco_synced_at?: string | null
          readiness?: Database["public"]["Enums"]["readiness"] | null
          recurrence_end_date?: string | null
          room_approval_received?: boolean
          room_needed?: string | null
          room_not_needed?: boolean
          room_request_submitted?: boolean
          rrule?: string | null
          social_ads?: boolean
          start_at?: string
          sub_calendar?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_class_series_id_fkey"
            columns: ["class_series_id"]
            isOneToOne: false
            referencedRelation: "class_series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_mission_trip_id_fkey"
            columns: ["mission_trip_id"]
            isOneToOne: false
            referencedRelation: "mission_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_plan_submissions: {
        Row: {
          created_at: string
          cycle_id: string
          id: string
          leader_id: string
          reviewed_at: string | null
          reviewer_id: string | null
          reviewer_note: string | null
          status: Database["public"]["Enums"]["plan_submission_status"]
          sub_calendar: string
          submitted_at: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cycle_id: string
          id?: string
          leader_id: string
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string | null
          status?: Database["public"]["Enums"]["plan_submission_status"]
          sub_calendar: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cycle_id?: string
          id?: string
          leader_id?: string
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string | null
          status?: Database["public"]["Enums"]["plan_submission_status"]
          sub_calendar?: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_plan_submissions_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "calendar_planning_cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_plan_submissions_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_plan_submissions_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_planning_cycles: {
        Row: {
          closes_at: string
          created_at: string
          created_by: string | null
          id: string
          opens_at: string
          plan_year: number
          status: Database["public"]["Enums"]["planning_cycle_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closes_at: string
          created_at?: string
          created_by?: string | null
          id?: string
          opens_at: string
          plan_year: number
          status?: Database["public"]["Enums"]["planning_cycle_status"]
          title: string
          updated_at?: string
        }
        Update: {
          closes_at?: string
          created_at?: string
          created_by?: string | null
          id?: string
          opens_at?: string
          plan_year?: number
          status?: Database["public"]["Enums"]["planning_cycle_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_planning_cycles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_proposed_events: {
        Row: {
          action_note: string | null
          all_day: boolean
          approved_event_id: string | null
          category: string | null
          church_covering: string | null
          created_at: string
          description: string | null
          end_at: string | null
          id: string
          leader_name: string | null
          leader_not_needed: boolean
          location: string | null
          missions_team_needed: boolean
          other_listings: string[]
          pco_registration: boolean
          reviewer_note: string | null
          room_needed: string | null
          room_not_needed: boolean
          social_ads: boolean
          start_at: string
          status: Database["public"]["Enums"]["proposed_event_status"]
          sub_calendar: string
          submission_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_note?: string | null
          all_day?: boolean
          approved_event_id?: string | null
          category?: string | null
          church_covering?: string | null
          created_at?: string
          description?: string | null
          end_at?: string | null
          id?: string
          leader_name?: string | null
          leader_not_needed?: boolean
          location?: string | null
          missions_team_needed?: boolean
          other_listings?: string[]
          pco_registration?: boolean
          reviewer_note?: string | null
          room_needed?: string | null
          room_not_needed?: boolean
          social_ads?: boolean
          start_at: string
          status?: Database["public"]["Enums"]["proposed_event_status"]
          sub_calendar?: string
          submission_id: string
          title: string
          updated_at?: string
        }
        Update: {
          action_note?: string | null
          all_day?: boolean
          approved_event_id?: string | null
          category?: string | null
          church_covering?: string | null
          created_at?: string
          description?: string | null
          end_at?: string | null
          id?: string
          leader_name?: string | null
          leader_not_needed?: boolean
          location?: string | null
          missions_team_needed?: boolean
          other_listings?: string[]
          pco_registration?: boolean
          reviewer_note?: string | null
          room_needed?: string | null
          room_not_needed?: boolean
          social_ads?: boolean
          start_at?: string
          status?: Database["public"]["Enums"]["proposed_event_status"]
          sub_calendar?: string
          submission_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_proposed_events_approved_event_id_fkey"
            columns: ["approved_event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_proposed_events_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "calendar_plan_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_sub_calendar_suggestions: {
        Row: {
          created_at: string
          dismissed: boolean
          first_seen_at: string
          group_name: string
          id: string
          last_seen_at: string
          pco_group_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dismissed?: boolean
          first_seen_at?: string
          group_name: string
          id?: string
          last_seen_at?: string
          pco_group_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dismissed?: boolean
          first_seen_at?: string
          group_name?: string
          id?: string
          last_seen_at?: string
          pco_group_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      calendar_sub_calendars: {
        Row: {
          color_token: string
          created_at: string
          id: string
          is_active: boolean
          key: string
          name: string
          owner_user_id: string | null
          pco_group_id: string | null
          sort_order: number
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color_token?: string
          created_at?: string
          id?: string
          is_active?: boolean
          key: string
          name: string
          owner_user_id?: string | null
          pco_group_id?: string | null
          sort_order?: number
          source?: string
          updated_at?: string
        }
        Update: {
          color_token?: string
          created_at?: string
          id?: string
          is_active?: boolean
          key?: string
          name?: string
          owner_user_id?: string | null
          pco_group_id?: string | null
          sort_order?: number
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_sub_calendars_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_deposits: {
        Row: {
          amount_cents: number
          created_at: string
          deposit_date: string
          id: string
          notes: string | null
          receipt_path: string
          submitted_by: string
          submitter_name: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          deposit_date: string
          id?: string
          notes?: string | null
          receipt_path: string
          submitted_by: string
          submitter_name?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          deposit_date?: string
          id?: string
          notes?: string | null
          receipt_path?: string
          submitted_by?: string
          submitter_name?: string | null
        }
        Relationships: []
      }
      cash_giving_intakes: {
        Row: {
          amount_cents: number | null
          amount_edited: boolean
          attestation_id: string | null
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          submitted_at: string | null
          submitted_by: string | null
          sunday_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          amount_edited?: boolean
          attestation_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          sunday_date: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number | null
          amount_edited?: boolean
          attestation_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          sunday_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      cg_coach_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          coach_user_id: string | null
          group_id: string
          group_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          coach_user_id?: string | null
          group_id: string
          group_name?: string | null
          id?: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          coach_user_id?: string | null
          group_id?: string
          group_name?: string | null
          id?: string
        }
        Relationships: []
      }
      cg_pco_config: {
        Row: {
          group_type_id: string | null
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          group_type_id?: string | null
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          group_type_id?: string | null
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      cg_touchpoints: {
        Row: {
          created_at: string
          group_id: string
          group_name: string | null
          id: string
          kind: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          group_name?: string | null
          id?: string
          kind: string
          note?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          group_name?: string | null
          id?: string
          kind?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      checklist_template_items: {
        Row: {
          created_at: string
          id: string
          label: string
          position: number
          template_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          position?: number
          template_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          position?: number
          template_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklist_template_items_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "checklist_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_templates: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      class_series: {
        Row: {
          active: boolean
          bysetpos: number | null
          byweekday: string[]
          calendar_event_id: string | null
          created_at: string
          created_by: string | null
          default_childcare_needed: boolean
          default_leader_name: string | null
          default_room_id: string | null
          default_teacher_name: string | null
          end_date: string | null
          end_time: string | null
          excluded_dates: string[]
          freq: string
          id: string
          interval: number
          name: string
          start_date: string | null
          start_time: string | null
          updated_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          bysetpos?: number | null
          byweekday?: string[]
          calendar_event_id?: string | null
          created_at?: string
          created_by?: string | null
          default_childcare_needed?: boolean
          default_leader_name?: string | null
          default_room_id?: string | null
          default_teacher_name?: string | null
          end_date?: string | null
          end_time?: string | null
          excluded_dates?: string[]
          freq?: string
          id?: string
          interval?: number
          name: string
          start_date?: string | null
          start_time?: string | null
          updated_at?: string
          weekday: number
        }
        Update: {
          active?: boolean
          bysetpos?: number | null
          byweekday?: string[]
          calendar_event_id?: string | null
          created_at?: string
          created_by?: string | null
          default_childcare_needed?: boolean
          default_leader_name?: string | null
          default_room_id?: string | null
          default_teacher_name?: string | null
          end_date?: string | null
          end_time?: string | null
          excluded_dates?: string[]
          freq?: string
          id?: string
          interval?: number
          name?: string
          start_date?: string | null
          start_time?: string | null
          updated_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "class_series_default_room_id_fkey"
            columns: ["default_room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      comms_channel_managers: {
        Row: {
          channel_key: string
          created_at: string
          manager_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel_key: string
          created_at?: string
          manager_id?: string | null
          updated_at?: string
        }
        Update: {
          channel_key?: string
          created_at?: string
          manager_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comms_channel_managers_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      decisions: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          meeting_id: string | null
          motion_text: string | null
          notes: string | null
          outcome: string
          title: string
          updated_at: string
          vote_abstain: number
          vote_no: number
          vote_yes: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          meeting_id?: string | null
          motion_text?: string | null
          notes?: string | null
          outcome?: string
          title: string
          updated_at?: string
          vote_abstain?: number
          vote_no?: number
          vote_yes?: number
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          meeting_id?: string | null
          motion_text?: string | null
          notes?: string | null
          outcome?: string
          title?: string
          updated_at?: string
          vote_abstain?: number
          vote_no?: number
          vote_yes?: number
        }
        Relationships: [
          {
            foreignKeyName: "decisions_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_action_items: {
        Row: {
          assignee_id: string | null
          completed: boolean
          created_at: string
          created_by: string | null
          due_date: string | null
          executive_session: boolean
          google_task_id: string | null
          google_task_pushed_at: string | null
          google_task_pushed_by: string | null
          id: string
          meeting_id: string | null
          notes: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          completed?: boolean
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          executive_session?: boolean
          google_task_id?: string | null
          google_task_pushed_at?: string | null
          google_task_pushed_by?: string | null
          id?: string
          meeting_id?: string | null
          notes?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          completed?: boolean
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          executive_session?: boolean
          google_task_id?: string | null
          google_task_pushed_at?: string | null
          google_task_pushed_by?: string | null
          id?: string
          meeting_id?: string | null
          notes?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "elder_action_items_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "elder_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_agenda_items: {
        Row: {
          body: string | null
          carry_to_next: boolean
          created_at: string
          created_by: string | null
          executive_session: boolean
          id: string
          meeting_id: string
          owner_id: string | null
          position: number
          section_key: string
          source: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          carry_to_next?: boolean
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          meeting_id: string
          owner_id?: string | null
          position?: number
          section_key: string
          source?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          carry_to_next?: boolean
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          meeting_id?: string
          owner_id?: string | null
          position?: number
          section_key?: string
          source?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "elder_agenda_items_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "elder_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_email_settings: {
        Row: {
          briefing_enabled: boolean
          briefing_send_hour: number
          id: string
          recap_enabled: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          briefing_enabled?: boolean
          briefing_send_hour?: number
          id?: string
          recap_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          briefing_enabled?: boolean
          briefing_send_hour?: number
          id?: string
          recap_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      elder_joint_deacon_items: {
        Row: {
          body: string | null
          created_at: string
          created_by: string | null
          executive_session: boolean
          id: string
          meeting_id: string
          position: number
          sub_section: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          meeting_id: string
          position?: number
          sub_section: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          meeting_id?: string
          position?: number
          sub_section?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "elder_joint_deacon_items_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "elder_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_meeting_archive: {
        Row: {
          action_items: NonNullable<Json>
          agenda: NonNullable<Json>
          attendees: NonNullable<Json>
          created_at: string
          id: string
          imported_by: string | null
          meeting_date: string
          meeting_type: string
          raw_text: string | null
          source_url: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          action_items?: NonNullable<Json>
          agenda?: NonNullable<Json>
          attendees?: NonNullable<Json>
          created_at?: string
          id?: string
          imported_by?: string | null
          meeting_date: string
          meeting_type?: string
          raw_text?: string | null
          source_url?: string | null
          title?: string | null
        }
        Update: {
          action_items?: NonNullable<Json>
          agenda?: NonNullable<Json>
          attendees?: NonNullable<Json>
          created_at?: string
          id?: string
          imported_by?: string | null
          meeting_date?: string
          meeting_type?: string
          raw_text?: string | null
          source_url?: string | null
          title?: string | null
        }
        Relationships: []
      }
      elder_meeting_attendees: {
        Row: {
          attendee_kind: string
          created_at: string
          id: string
          meeting_id: string
          present: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attendee_kind: string
          created_at?: string
          id?: string
          meeting_id: string
          present?: boolean
          user_id: string
        }
        Update: {
          attendee_kind?: string
          created_at?: string
          id?: string
          meeting_id?: string
          present?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "elder_meeting_attendees_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "elder_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_meetings: {
        Row: {
          agenda: NonNullable<Json>
          briefing_sent_at: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          id: string
          location: string | null
          meeting_date: string
          meeting_type: string
          notes: string | null
          recap_sent_at: string | null
          start_time: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agenda?: NonNullable<Json>
          briefing_sent_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          meeting_date: string
          meeting_type?: string
          notes?: string | null
          recap_sent_at?: string | null
          start_time?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          agenda?: NonNullable<Json>
          briefing_sent_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          meeting_date?: string
          meeting_type?: string
          notes?: string | null
          recap_sent_at?: string | null
          start_time?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      elder_motion_votes: {
        Row: {
          choice: Database["public"]["Enums"]["elder_motion_choice"]
          comment: string | null
          id: string
          motion_id: string
          updated_at: string
          voted_at: string
          voter_id: string
        }
        ComputedFields: never
        Insert: {
          choice: Database["public"]["Enums"]["elder_motion_choice"]
          comment?: string | null
          id?: string
          motion_id: string
          updated_at?: string
          voted_at?: string
          voter_id: string
        }
        Update: {
          choice?: Database["public"]["Enums"]["elder_motion_choice"]
          comment?: string | null
          id?: string
          motion_id?: string
          updated_at?: string
          voted_at?: string
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "elder_motion_votes_motion_id_fkey"
            columns: ["motion_id"]
            isOneToOne: false
            referencedRelation: "elder_motions"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_motions: {
        Row: {
          close_notified_at: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          created_by: string
          deadline_at: string
          description: string | null
          id: string
          open_notified_at: string | null
          outcome: Database["public"]["Enums"]["elder_motion_outcome"]
          tally_abstain: number
          tally_no: number
          tally_yes: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          close_notified_at?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          created_by: string
          deadline_at: string
          description?: string | null
          id?: string
          open_notified_at?: string | null
          outcome?: Database["public"]["Enums"]["elder_motion_outcome"]
          tally_abstain?: number
          tally_no?: number
          tally_yes?: number
          title: string
          updated_at?: string
        }
        Update: {
          close_notified_at?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          created_by?: string
          deadline_at?: string
          description?: string | null
          id?: string
          open_notified_at?: string | null
          outcome?: Database["public"]["Enums"]["elder_motion_outcome"]
          tally_abstain?: number
          tally_no?: number
          tally_yes?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      elder_next_meeting_seed: {
        Row: {
          body: string | null
          consumed_meeting_id: string | null
          created_at: string
          created_by: string | null
          executive_session: boolean
          id: string
          section_key: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          consumed_meeting_id?: string | null
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          section_key?: string
          title: string
        }
        Update: {
          body?: string | null
          consumed_meeting_id?: string | null
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          section_key?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "elder_next_meeting_seed_consumed_meeting_id_fkey"
            columns: ["consumed_meeting_id"]
            isOneToOne: false
            referencedRelation: "elder_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_pco_config: {
        Row: {
          assigned_elder_field_id: string | null
          elevated_care_field_id: string | null
          id: string
          list_id: string | null
          spiritual_health_field_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_elder_field_id?: string | null
          elevated_care_field_id?: string | null
          id?: string
          list_id?: string | null
          spiritual_health_field_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assigned_elder_field_id?: string | null
          elevated_care_field_id?: string | null
          id?: string
          list_id?: string | null
          spiritual_health_field_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      elder_section_notes: {
        Row: {
          created_at: string
          executive_session: boolean
          id: string
          meeting_id: string
          notes: string | null
          section_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          executive_session?: boolean
          id?: string
          meeting_id: string
          notes?: string | null
          section_key: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          executive_session?: boolean
          id?: string
          meeting_id?: string
          notes?: string | null
          section_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "elder_section_notes_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "elder_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      elder_threshold_notifications: {
        Row: {
          last_notified_days: number
          notified_at: string
          pco_person_id: string
          threshold: number
        }
        ComputedFields: never
        Insert: {
          last_notified_days: number
          notified_at?: string
          pco_person_id: string
          threshold: number
        }
        Update: {
          last_notified_days?: number
          notified_at?: string
          pco_person_id?: string
          threshold?: number
        }
        Relationships: []
      }
      event_checklist_items: {
        Row: {
          action_item_id: string | null
          assignee_id: string | null
          created_at: string
          created_by: string | null
          done: boolean
          due_date: string | null
          event_id: string
          id: string
          label: string
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_item_id?: string | null
          assignee_id?: string | null
          created_at?: string
          created_by?: string | null
          done?: boolean
          due_date?: string | null
          event_id: string
          id?: string
          label: string
          position?: number
          updated_at?: string
        }
        Update: {
          action_item_id?: string | null
          assignee_id?: string | null
          created_at?: string
          created_by?: string | null
          done?: boolean
          due_date?: string | null
          event_id?: string
          id?: string
          label?: string
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_checklist_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          event_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          event_id: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          event_id?: string
          id?: string
        }
        Relationships: []
      }
      event_plan_templates: {
        Row: {
          content: string
          created_at: string
          created_by: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      event_rooms: {
        Row: {
          approval_received: boolean
          created_at: string
          event_id: string
          id: string
          request_submitted: boolean
          room_id: string
        }
        ComputedFields: never
        Insert: {
          approval_received?: boolean
          created_at?: string
          event_id: string
          id?: string
          request_submitted?: boolean
          room_id: string
        }
        Update: {
          approval_received?: boolean
          created_at?: string
          event_id?: string
          id?: string
          request_submitted?: boolean
          room_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rooms_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_rooms_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      event_sunday_slots: {
        Row: {
          channel: string
          created_at: string
          created_by: string | null
          event_id: string | null
          id: string
          sunday_date: string
          text_label: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          created_by?: string | null
          event_id?: string | null
          id?: string
          sunday_date: string
          text_label?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          created_by?: string | null
          event_id?: string | null
          id?: string
          sunday_date?: string
          text_label?: string | null
        }
        Relationships: []
      }
      event_template_attachments: {
        Row: {
          created_at: string
          event_id: string
          id: string
          template_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          template_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_template_attachments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_template_attachments_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "checklist_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      event_template_item_state: {
        Row: {
          created_at: string
          done: boolean
          event_id: string
          id: string
          occurrence_date: string
          template_item_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          event_id: string
          id?: string
          occurrence_date: string
          template_item_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          done?: boolean
          event_id?: string
          id?: string
          occurrence_date?: string
          template_item_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_template_item_state_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_template_item_state_template_item_id_fkey"
            columns: ["template_item_id"]
            isOneToOne: false
            referencedRelation: "checklist_template_items"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_reports: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          fiscal_year: number
          id: string
          imported_at: string | null
          imported_by: string | null
          label: string | null
          mime_type: string | null
          month: number
          parsed_metrics: Json | null
          report_type: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          fiscal_year: number
          id?: string
          imported_at?: string | null
          imported_by?: string | null
          label?: string | null
          mime_type?: string | null
          month: number
          parsed_metrics?: Json | null
          report_type?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          fiscal_year?: number
          id?: string
          imported_at?: string | null
          imported_by?: string | null
          label?: string | null
          mime_type?: string | null
          month?: number
          parsed_metrics?: Json | null
          report_type?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      finance_snapshot_lines: {
        Row: {
          annual_budget: number | null
          category_id: string
          created_at: string
          id: string
          snapshot_id: string
          ytd_actual: number
          ytd_budget: number
        }
        ComputedFields: never
        Insert: {
          annual_budget?: number | null
          category_id: string
          created_at?: string
          id?: string
          snapshot_id: string
          ytd_actual?: number
          ytd_budget?: number
        }
        Update: {
          annual_budget?: number | null
          category_id?: string
          created_at?: string
          id?: string
          snapshot_id?: string
          ytd_actual?: number
          ytd_budget?: number
        }
        Relationships: [
          {
            foreignKeyName: "finance_snapshot_lines_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "budget_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_snapshot_lines_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "finance_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_snapshots: {
        Row: {
          as_of_month: number
          created_at: string
          created_by: string | null
          fiscal_year: number
          id: string
          notes: string | null
          source_report_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          as_of_month: number
          created_at?: string
          created_by?: string | null
          fiscal_year: number
          id?: string
          notes?: string | null
          source_report_id?: string | null
          updated_at?: string
        }
        Update: {
          as_of_month?: number
          created_at?: string
          created_by?: string | null
          fiscal_year?: number
          id?: string
          notes?: string | null
          source_report_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_snapshots_source_report_id_fkey"
            columns: ["source_report_id"]
            isOneToOne: false
            referencedRelation: "finance_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      governing_document_versions: {
        Row: {
          created_at: string
          document_id: string
          file_name: string
          file_path: string
          id: string
          mime_type: string | null
          notes: string | null
          size_bytes: number | null
          uploaded_by: string | null
          version_label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id: string
          file_name: string
          file_path: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
          version_label: string
        }
        Update: {
          created_at?: string
          document_id?: string
          file_name?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
          version_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "governing_document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "governing_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      governing_documents: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          current_version_id: string | null
          description: string | null
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          current_version_id?: string | null
          description?: string | null
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          current_version_id?: string | null
          description?: string | null
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "governing_documents_current_version_fk"
            columns: ["current_version_id"]
            isOneToOne: false
            referencedRelation: "governing_document_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_event_notes: {
        Row: {
          created_at: string
          event_id: string | null
          id: string
          meeting_id: string
          notes: string | null
          occurrence_date: string
          pco_instance_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id?: string | null
          id?: string
          meeting_id: string
          notes?: string | null
          occurrence_date: string
          pco_instance_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_id?: string | null
          id?: string
          meeting_id?: string
          notes?: string | null
          occurrence_date?: string
          pco_instance_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      meeting_section_notes: {
        Row: {
          created_at: string
          id: string
          meeting_id: string
          notes: string | null
          section_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          meeting_id: string
          notes?: string | null
          section_key: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          meeting_id?: string
          notes?: string | null
          section_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      meetings: {
        Row: {
          agenda: NonNullable<Json>
          completed_at: string | null
          created_at: string
          created_by: string | null
          id: string
          meeting_date: string
          notes: string | null
          recap_sent_at: string | null
          status: string
          title: string
          transcript: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agenda?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_date: string
          notes?: string | null
          recap_sent_at?: string | null
          status?: string
          title?: string
          transcript?: string | null
          updated_at?: string
        }
        Update: {
          agenda?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          meeting_date?: string
          notes?: string | null
          recap_sent_at?: string | null
          status?: string
          title?: string
          transcript?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      member_interviews: {
        Row: {
          archived: boolean
          assigned_elder_ids: string[]
          candidate_name: string
          created_at: string
          created_by: string | null
          executive_session: boolean
          id: string
          notes: string | null
          scheduled_for: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          assigned_elder_ids?: string[]
          candidate_name: string
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          notes?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          assigned_elder_ids?: string[]
          candidate_name?: string
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          notes?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      membership_followups: {
        Row: {
          assigned_elder_id: string | null
          created_at: string
          created_by: string | null
          executive_session: boolean
          id: string
          last_contact_date: string | null
          notes: string | null
          person_name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_elder_id?: string | null
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          last_contact_date?: string | null
          notes?: string | null
          person_name: string
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_elder_id?: string | null
          created_at?: string
          created_by?: string | null
          executive_session?: boolean
          id?: string
          last_contact_date?: string | null
          notes?: string | null
          person_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      ministry_action_plans: {
        Row: {
          annual_calendar: NonNullable<Json>
          calendar_year: number
          campus: string
          created_at: string
          cycle_id: string | null
          department: string
          fiscal_year: number | null
          goals: NonNullable<Json>
          id: string
          leader_name: string
          ministry_area: Database["public"]["Enums"]["ministry_area"] | null
          opportunities: NonNullable<Json>
          org_structure: string
          programs: NonNullable<Json>
          purpose: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["ministry_plan_status"]
          strengths: NonNullable<Json>
          submitted_at: string | null
          threats: NonNullable<Json>
          updated_at: string
          user_id: string
          weaknesses: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          annual_calendar?: NonNullable<Json>
          calendar_year?: number
          campus?: string
          created_at?: string
          cycle_id?: string | null
          department?: string
          fiscal_year?: number | null
          goals?: NonNullable<Json>
          id?: string
          leader_name?: string
          ministry_area?: Database["public"]["Enums"]["ministry_area"] | null
          opportunities?: NonNullable<Json>
          org_structure?: string
          programs?: NonNullable<Json>
          purpose?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["ministry_plan_status"]
          strengths?: NonNullable<Json>
          submitted_at?: string | null
          threats?: NonNullable<Json>
          updated_at?: string
          user_id: string
          weaknesses?: NonNullable<Json>
        }
        Update: {
          annual_calendar?: NonNullable<Json>
          calendar_year?: number
          campus?: string
          created_at?: string
          cycle_id?: string | null
          department?: string
          fiscal_year?: number | null
          goals?: NonNullable<Json>
          id?: string
          leader_name?: string
          ministry_area?: Database["public"]["Enums"]["ministry_area"] | null
          opportunities?: NonNullable<Json>
          org_structure?: string
          programs?: NonNullable<Json>
          purpose?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["ministry_plan_status"]
          strengths?: NonNullable<Json>
          submitted_at?: string | null
          threats?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          weaknesses?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ministry_action_plans_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "ministry_plan_cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_budget_submissions: {
        Row: {
          created_at: string
          cycle_id: string
          feedback_body: string | null
          feedback_submitted_at: string | null
          id: string
          ministry_area: string
          reviewed_by: string | null
          rough_status: string
          rough_submitted_at: string | null
          sheet_status: string
          sheet_submitted_at: string | null
          sheet_url: string | null
          spending_report_path: string | null
          spending_report_uploaded_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cycle_id: string
          feedback_body?: string | null
          feedback_submitted_at?: string | null
          id?: string
          ministry_area: string
          reviewed_by?: string | null
          rough_status?: string
          rough_submitted_at?: string | null
          sheet_status?: string
          sheet_submitted_at?: string | null
          sheet_url?: string | null
          spending_report_path?: string | null
          spending_report_uploaded_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          cycle_id?: string
          feedback_body?: string | null
          feedback_submitted_at?: string | null
          id?: string
          ministry_area?: string
          reviewed_by?: string | null
          rough_status?: string
          rough_submitted_at?: string | null
          sheet_status?: string
          sheet_submitted_at?: string | null
          sheet_url?: string | null
          spending_report_path?: string | null
          spending_report_uploaded_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ministry_budget_submissions_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "budget_cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_high_level_plans: {
        Row: {
          carried_to_map_id: string | null
          created_at: string
          fiscal_year: number
          id: string
          ministry_area: string
          notes: string
          purpose: string
          submission_id: string
          swot_seeds: NonNullable<Json>
          top_goals: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          carried_to_map_id?: string | null
          created_at?: string
          fiscal_year: number
          id?: string
          ministry_area: string
          notes?: string
          purpose?: string
          submission_id: string
          swot_seeds?: NonNullable<Json>
          top_goals?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          carried_to_map_id?: string | null
          created_at?: string
          fiscal_year?: number
          id?: string
          ministry_area?: string
          notes?: string
          purpose?: string
          submission_id?: string
          swot_seeds?: NonNullable<Json>
          top_goals?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ministry_high_level_plans_carried_to_map_id_fkey"
            columns: ["carried_to_map_id"]
            isOneToOne: false
            referencedRelation: "ministry_action_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_high_level_plans_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: true
            referencedRelation: "ministry_budget_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_leader_assignments: {
        Row: {
          active: boolean
          created_at: string
          id: string
          ministry_area: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          ministry_area: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          ministry_area?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ministry_plan_cycles: {
        Row: {
          closes_at: string | null
          created_at: string
          created_by: string | null
          feedback_due_at: string | null
          fiscal_year: number
          id: string
          opens_at: string | null
          status: string
          submissions_due_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          feedback_due_at?: string | null
          fiscal_year: number
          id?: string
          opens_at?: string | null
          status?: string
          submissions_due_at?: string | null
          updated_at?: string
        }
        Update: {
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          feedback_due_at?: string | null
          fiscal_year?: number
          id?: string
          opens_at?: string | null
          status?: string
          submissions_due_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ministry_rough_budget_lines: {
        Row: {
          amount_annual: number
          category_id: string | null
          category_name: string
          created_at: string
          id: string
          note: string | null
          sort_order: number
          submission_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_annual?: number
          category_id?: string | null
          category_name: string
          created_at?: string
          id?: string
          note?: string | null
          sort_order?: number
          submission_id: string
          updated_at?: string
        }
        Update: {
          amount_annual?: number
          category_id?: string | null
          category_name?: string
          created_at?: string
          id?: string
          note?: string | null
          sort_order?: number
          submission_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ministry_rough_budget_lines_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "budget_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_rough_budget_lines_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "ministry_budget_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_trips: {
        Row: {
          adults_count: number | null
          alternate_dates: string | null
          church_context: string | null
          church_name: string
          comms_preference: string | null
          confirm_checklist: NonNullable<Json>
          coordinator_on_call_name: string | null
          coordinator_on_call_phone: string | null
          created_at: string
          created_by: string | null
          daily_window_end: string | null
          daily_window_start: string | null
          dietary_flags: string | null
          draft_itinerary: string | null
          end_date: string | null
          id: string
          inquiry_submitted_at: string | null
          inquiry_token: string
          itinerary_doc_id: string | null
          itinerary_doc_url: string | null
          itinerary_due_date: string | null
          itinerary_file_name: string | null
          itinerary_file_path: string | null
          itinerary_link: string | null
          itinerary_owner: string | null
          leader_email: string | null
          leader_name: string | null
          leader_phone: string | null
          lodging_status: string | null
          notes: string | null
          outreach_tracks: string[]
          planning_call_at: string | null
          planning_notes: NonNullable<Json>
          position: number
          primary_focus: string | null
          skipped_steps: NonNullable<Json>
          start_date: string | null
          status: Database["public"]["Enums"]["trip_status"]
          step_notes: NonNullable<Json>
          steps: NonNullable<Json>
          students_count: number | null
          team_headcount: number | null
          team_number: string | null
          transport_status: string | null
          updated_at: string
          vision: string | null
        }
        ComputedFields: never
        Insert: {
          adults_count?: number | null
          alternate_dates?: string | null
          church_context?: string | null
          church_name: string
          comms_preference?: string | null
          confirm_checklist?: NonNullable<Json>
          coordinator_on_call_name?: string | null
          coordinator_on_call_phone?: string | null
          created_at?: string
          created_by?: string | null
          daily_window_end?: string | null
          daily_window_start?: string | null
          dietary_flags?: string | null
          draft_itinerary?: string | null
          end_date?: string | null
          id?: string
          inquiry_submitted_at?: string | null
          inquiry_token?: string
          itinerary_doc_id?: string | null
          itinerary_doc_url?: string | null
          itinerary_due_date?: string | null
          itinerary_file_name?: string | null
          itinerary_file_path?: string | null
          itinerary_link?: string | null
          itinerary_owner?: string | null
          leader_email?: string | null
          leader_name?: string | null
          leader_phone?: string | null
          lodging_status?: string | null
          notes?: string | null
          outreach_tracks?: string[]
          planning_call_at?: string | null
          planning_notes?: NonNullable<Json>
          position?: number
          primary_focus?: string | null
          skipped_steps?: NonNullable<Json>
          start_date?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          step_notes?: NonNullable<Json>
          steps?: NonNullable<Json>
          students_count?: number | null
          team_headcount?: number | null
          team_number?: string | null
          transport_status?: string | null
          updated_at?: string
          vision?: string | null
        }
        Update: {
          adults_count?: number | null
          alternate_dates?: string | null
          church_context?: string | null
          church_name?: string
          comms_preference?: string | null
          confirm_checklist?: NonNullable<Json>
          coordinator_on_call_name?: string | null
          coordinator_on_call_phone?: string | null
          created_at?: string
          created_by?: string | null
          daily_window_end?: string | null
          daily_window_start?: string | null
          dietary_flags?: string | null
          draft_itinerary?: string | null
          end_date?: string | null
          id?: string
          inquiry_submitted_at?: string | null
          inquiry_token?: string
          itinerary_doc_id?: string | null
          itinerary_doc_url?: string | null
          itinerary_due_date?: string | null
          itinerary_file_name?: string | null
          itinerary_file_path?: string | null
          itinerary_link?: string | null
          itinerary_owner?: string | null
          leader_email?: string | null
          leader_name?: string | null
          leader_phone?: string | null
          lodging_status?: string | null
          notes?: string | null
          outreach_tracks?: string[]
          planning_call_at?: string | null
          planning_notes?: NonNullable<Json>
          position?: number
          primary_focus?: string | null
          skipped_steps?: NonNullable<Json>
          start_date?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          step_notes?: NonNullable<Json>
          steps?: NonNullable<Json>
          students_count?: number | null
          team_headcount?: number | null
          team_number?: string | null
          transport_status?: string | null
          updated_at?: string
          vision?: string | null
        }
        Relationships: []
      }
      oauth_states: {
        Row: {
          created_at: string
          expires_at: string
          provider: string
          state: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          provider: string
          state: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          provider?: string
          state?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_task_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          task_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "onboarding_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_tasks: {
        Row: {
          action_item_id: string | null
          assignee_id: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          is_completed: boolean
          is_skipped: boolean
          parent_task_id: string | null
          section_name: string
          skipped_reason: string | null
          sort_order: number
          source_template_id: string | null
          task_name: string
          updated_at: string
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          action_item_id?: string | null
          assignee_id?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          is_completed?: boolean
          is_skipped?: boolean
          parent_task_id?: string | null
          section_name: string
          skipped_reason?: string | null
          sort_order?: number
          source_template_id?: string | null
          task_name: string
          updated_at?: string
          workflow_id: string
        }
        Update: {
          action_item_id?: string | null
          assignee_id?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          is_completed?: boolean
          is_skipped?: boolean
          parent_task_id?: string | null
          section_name?: string
          skipped_reason?: string | null
          sort_order?: number
          source_template_id?: string | null
          task_name?: string
          updated_at?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "onboarding_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "onboarding_tasks_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "onboarding_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_templates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_onsite_only: boolean
          parent_id: string | null
          section_name: string
          sort_order: number
          task_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_onsite_only?: boolean
          parent_id?: string | null
          section_name: string
          sort_order?: number
          task_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_onsite_only?: boolean
          parent_id?: string | null
          section_name?: string
          sort_order?: number
          task_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_templates_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "onboarding_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_workflow_sections: {
        Row: {
          created_at: string
          id: string
          section_name: string
          sort_order: number
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          section_name: string
          sort_order?: number
          workflow_id: string
        }
        Update: {
          created_at?: string
          id?: string
          section_name?: string
          sort_order?: number
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_workflow_sections_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "onboarding_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_workflows: {
        Row: {
          created_at: string
          created_by: string | null
          hire_type: string
          id: string
          new_hire_email: string | null
          new_hire_name: string
          start_date: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          hire_type: string
          id?: string
          new_hire_email?: string | null
          new_hire_name: string
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          hire_type?: string
          id?: string
          new_hire_email?: string | null
          new_hire_name?: string
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      pathway_entries: {
        Row: {
          author_id: string | null
          author_name: string | null
          body: string
          created_at: string
          entry_date: string
          from_stage: string | null
          from_track: string | null
          id: string
          kind: string
          person_id: string
          to_stage: string | null
          to_track: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_name?: string | null
          body?: string
          created_at?: string
          entry_date?: string
          from_stage?: string | null
          from_track?: string | null
          id?: string
          kind: string
          person_id: string
          to_stage?: string | null
          to_track?: string | null
        }
        Update: {
          author_id?: string | null
          author_name?: string | null
          body?: string
          created_at?: string
          entry_date?: string
          from_stage?: string | null
          from_track?: string | null
          id?: string
          kind?: string
          person_id?: string
          to_stage?: string | null
          to_track?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pathway_entries_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "pathway_people"
            referencedColumns: ["id"]
          },
        ]
      }
      pathway_people: {
        Row: {
          congregation: string | null
          created_at: string
          created_by: string | null
          full_name: string
          id: string
          pco_person_id: string | null
          placement_track: string | null
          stage: string
          stage_since: string
          track: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          congregation?: string | null
          created_at?: string
          created_by?: string | null
          full_name: string
          id?: string
          pco_person_id?: string | null
          placement_track?: string | null
          stage?: string
          stage_since?: string
          track?: string
          updated_at?: string
        }
        Update: {
          congregation?: string | null
          created_at?: string
          created_by?: string | null
          full_name?: string
          id?: string
          pco_person_id?: string | null
          placement_track?: string | null
          stage?: string
          stage_since?: string
          track?: string
          updated_at?: string
        }
        Relationships: []
      }
      pco_calendar_checklist: {
        Row: {
          action_item_id: string
          created_at: string
          id: string
          label: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          action_item_id: string
          created_at?: string
          id?: string
          label: string
          workspace_id: string
        }
        Update: {
          action_item_id?: string
          created_at?: string
          id?: string
          label?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pco_calendar_checklist_action_item_id_fkey"
            columns: ["action_item_id"]
            isOneToOne: true
            referencedRelation: "action_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pco_calendar_checklist_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "pco_calendar_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      pco_calendar_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          workspace_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pco_calendar_comments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "pco_calendar_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      pco_calendar_workspaces: {
        Row: {
          channels: string[]
          childcare_needed: boolean
          created_at: string
          event_id: string
          id: string
          instance_id: string
          location_note: string | null
          name: string
          no_room_needed: boolean
          owner_id: string | null
          rooms_note: string | null
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          channels?: string[]
          childcare_needed?: boolean
          created_at?: string
          event_id: string
          id?: string
          instance_id: string
          location_note?: string | null
          name: string
          no_room_needed?: boolean
          owner_id?: string | null
          rooms_note?: string | null
          starts_at: string
        }
        Update: {
          channels?: string[]
          childcare_needed?: boolean
          created_at?: string
          event_id?: string
          id?: string
          instance_id?: string
          location_note?: string | null
          name?: string
          no_room_needed?: boolean
          owner_id?: string | null
          rooms_note?: string | null
          starts_at?: string
        }
        Relationships: []
      }
      pco_care_assignments: {
        Row: {
          pco_person_id: string
          secondary_elder: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          pco_person_id: string
          secondary_elder?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          pco_person_id?: string
          secondary_elder?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      pco_pastoral_notes: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          executive_session: boolean
          id: string
          meeting_id: string | null
          pco_person_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          executive_session?: boolean
          id?: string
          meeting_id?: string | null
          pco_person_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          executive_session?: boolean
          id?: string
          meeting_id?: string | null
          pco_person_id?: string
        }
        Relationships: []
      }
      pco_services_config: {
        Row: {
          id: boolean
          sunday_service_type_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          sunday_service_type_id?: string | null
          updated_at?: string
        }
        Update: {
          id?: boolean
          sunday_service_type_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pco_signup_ignores: {
        Row: {
          created_at: string
          ignored_by: string | null
          signup_id: string
          signup_name: string | null
          signup_time_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ignored_by?: string | null
          signup_id: string
          signup_name?: string | null
          signup_time_id: string
        }
        Update: {
          created_at?: string
          ignored_by?: string | null
          signup_id?: string
          signup_name?: string | null
          signup_time_id?: string
        }
        Relationships: []
      }
      pco_touchpoints: {
        Row: {
          created_at: string
          direction: string | null
          id: string
          kind: string
          note: string | null
          pco_person_id: string
          person_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction?: string | null
          id?: string
          kind: string
          note?: string | null
          pco_person_id: string
          person_name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          direction?: string | null
          id?: string
          kind?: string
          note?: string | null
          pco_person_id?: string
          person_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          onboarded_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          onboarded_at?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          onboarded_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      rooms: {
        Row: {
          active: boolean
          capacity: number | null
          created_at: string
          id: string
          name: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          capacity?: number | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          capacity?: number | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      serve_leader_touchpoints: {
        Row: {
          created_at: string
          direction: string | null
          id: string
          kind: string
          note: string | null
          pco_person_id: string
          person_name: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction?: string | null
          id?: string
          kind: string
          note?: string | null
          pco_person_id: string
          person_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          direction?: string | null
          id?: string
          kind?: string
          note?: string | null
          pco_person_id?: string
          person_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sunday_review_nudges: {
        Row: {
          active: boolean
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          section: string
          updated_at: string
          weekday_offset: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          section: string
          updated_at?: string
          weekday_offset?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          section?: string
          updated_at?: string
          weekday_offset?: number
        }
        Relationships: []
      }
      sunday_reviews: {
        Row: {
          confession_notes: string | null
          confession_rating: number | null
          connect_notes: string | null
          connect_rating: number | null
          created_at: string
          follow_up_needed: string | null
          god_at_work: string | null
          id: string
          opportunities: string | null
          sermon_notes: string | null
          sermon_rating: number | null
          service_date: string
          submitted_by: string | null
          thank_this_week: string | null
          updated_at: string
          wins: string | null
          worship_notes: string | null
          worship_rating: number | null
        }
        ComputedFields: never
        Insert: {
          confession_notes?: string | null
          confession_rating?: number | null
          connect_notes?: string | null
          connect_rating?: number | null
          created_at?: string
          follow_up_needed?: string | null
          god_at_work?: string | null
          id?: string
          opportunities?: string | null
          sermon_notes?: string | null
          sermon_rating?: number | null
          service_date: string
          submitted_by?: string | null
          thank_this_week?: string | null
          updated_at?: string
          wins?: string | null
          worship_notes?: string | null
          worship_rating?: number | null
        }
        Update: {
          confession_notes?: string | null
          confession_rating?: number | null
          connect_notes?: string | null
          connect_rating?: number | null
          created_at?: string
          follow_up_needed?: string | null
          god_at_work?: string | null
          id?: string
          opportunities?: string | null
          sermon_notes?: string | null
          sermon_rating?: number | null
          service_date?: string
          submitted_by?: string | null
          thank_this_week?: string | null
          updated_at?: string
          wins?: string | null
          worship_notes?: string | null
          worship_rating?: number | null
        }
        Relationships: []
      }
      user_integrations: {
        Row: {
          access_token: string | null
          auto_push: boolean
          created_at: string
          expires_at: string | null
          id: string
          provider: string
          refresh_token: string
          scope: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          auto_push?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          provider: string
          refresh_token: string
          scope?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          auto_push?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          provider?: string
          refresh_token?: string
          scope?: string | null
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
        ComputedFields: never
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
      can_access_pathway: { Args: { _user_id: string }; Returns: boolean }
      can_edit_sub_calendar: {
        Args: { _key: string; _user_id: string }
        Returns: boolean
      }
      create_pco_checklist_task: {
        Args: {
          _assignee_id: string
          _created_by: string
          _due_date: string
          _label: string
          _notes: string
          _title: string
          _workspace_id: string
        }
        Returns: string
      }
      ensure_staff_hub_cron_secret: {
        Args: { secret_value: string }
        Returns: undefined
      }
      extract_finance_account_code: { Args: { _name: string }; Returns: string }
      has_any_app_role: { Args: { _user_id: string }; Returns: boolean }
      has_any_elder_access: { Args: { _user_id: string }; Returns: boolean }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_deacon_access: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_calendar_admin: { Args: { _user_id: string }; Returns: boolean }
      is_cg_coach: { Args: { _user_id: string }; Returns: boolean }
      is_chair_of_deacons: { Args: { _user_id: string }; Returns: boolean }
      is_full_elder: { Args: { _user_id: string }; Returns: boolean }
      is_serve_leader_admin: { Args: { _user_id: string }; Returns: boolean }
      is_staff_member: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "core"
        | "meeting"
        | "extended"
        | "elder"
        | "elder_candidate"
        | "cg_coach"
        | "deacon"
        | "chair_of_deacons"
        | "serve_leader_admin"
        | "calendar_admin"
      elder_motion_choice: "yes" | "no" | "abstain"
      elder_motion_outcome: "open" | "passed" | "failed" | "tied"
      ministry_area:
        | "Worship"
        | "AV"
        | "Prayer"
        | "Hospitality"
        | "Set Up"
        | "Creative"
        | "Men's"
        | "Women's"
        | "Kids"
        | "Youth"
        | "Connect"
        | "Other"
      ministry_plan_status:
        | "draft"
        | "submitted"
        | "under_review"
        | "approved"
        | "revision_requested"
      plan_submission_status:
        | "draft"
        | "submitted"
        | "in_review"
        | "approved"
        | "partially_approved"
        | "rejected"
        | "revision_requested"
      planning_cycle_status: "open" | "review" | "closed"
      proposed_event_status: "pending" | "approved" | "rejected"
      readiness: "green" | "yellow" | "red"
      trip_status:
        | "not_started"
        | "tbc"
        | "pre_trip"
        | "in_field"
        | "post_trip"
        | "complete"
        | "cancelled"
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
      app_role: [
        "core",
        "meeting",
        "extended",
        "elder",
        "elder_candidate",
        "cg_coach",
        "deacon",
        "chair_of_deacons",
        "serve_leader_admin",
        "calendar_admin",
      ],
      elder_motion_choice: ["yes", "no", "abstain"],
      elder_motion_outcome: ["open", "passed", "failed", "tied"],
      ministry_area: [
        "Worship",
        "AV",
        "Prayer",
        "Hospitality",
        "Set Up",
        "Creative",
        "Men's",
        "Women's",
        "Kids",
        "Youth",
        "Connect",
        "Other",
      ],
      ministry_plan_status: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "revision_requested",
      ],
      plan_submission_status: [
        "draft",
        "submitted",
        "in_review",
        "approved",
        "partially_approved",
        "rejected",
        "revision_requested",
      ],
      planning_cycle_status: ["open", "review", "closed"],
      proposed_event_status: ["pending", "approved", "rejected"],
      readiness: ["green", "yellow", "red"],
      trip_status: [
        "not_started",
        "tbc",
        "pre_trip",
        "in_field",
        "post_trip",
        "complete",
        "cancelled",
      ],
    },
  },
} as const
