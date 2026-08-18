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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          created_at: string
          duration_seconds: number | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          page_path: string | null
          referrer: string | null
          session_id: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          page_path?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          page_path?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      ascension_dossiers: {
        Row: {
          candidature_id: string | null
          contact_id: string
          created_at: string
          entered_at: string
          id: string
          outcome_at: string | null
          outcome_reason: string | null
          perte_motif: string | null
          plan_travail_at: string | null
          profil: string | null
          rdv_date: string | null
          rdv_parents_at: string | null
          reflexion_at: string | null
          relance_at: string | null
          relance_produit: string | null
          source_entry: string | null
          stage: string
          updated_at: string
        }
        Insert: {
          candidature_id?: string | null
          contact_id: string
          created_at?: string
          entered_at?: string
          id?: string
          outcome_at?: string | null
          outcome_reason?: string | null
          perte_motif?: string | null
          plan_travail_at?: string | null
          profil?: string | null
          rdv_date?: string | null
          rdv_parents_at?: string | null
          reflexion_at?: string | null
          relance_at?: string | null
          relance_produit?: string | null
          source_entry?: string | null
          stage?: string
          updated_at?: string
        }
        Update: {
          candidature_id?: string | null
          contact_id?: string
          created_at?: string
          entered_at?: string
          id?: string
          outcome_at?: string | null
          outcome_reason?: string | null
          perte_motif?: string | null
          plan_travail_at?: string | null
          profil?: string | null
          rdv_date?: string | null
          rdv_parents_at?: string | null
          reflexion_at?: string | null
          relance_at?: string | null
          relance_produit?: string | null
          source_entry?: string | null
          stage?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ascension_dossiers_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ascension_dossiers_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: true
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ascension_dossiers_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: true
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      ascension_notes: {
        Row: {
          author: string | null
          body: string
          created_at: string
          dossier_id: string
          id: string
          stage: string | null
        }
        Insert: {
          author?: string | null
          body: string
          created_at?: string
          dossier_id: string
          id?: string
          stage?: string | null
        }
        Update: {
          author?: string | null
          body?: string
          created_at?: string
          dossier_id?: string
          id?: string
          stage?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ascension_notes_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "ascension_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      backfill_talents_log: {
        Row: {
          action: string
          contact_id: string | null
          dry_run: boolean
          error_message: string | null
          executed_at: string
          id: string
          talent_email: string | null
          talent_id: string
        }
        Insert: {
          action: string
          contact_id?: string | null
          dry_run?: boolean
          error_message?: string | null
          executed_at?: string
          id?: string
          talent_email?: string | null
          talent_id: string
        }
        Update: {
          action?: string
          contact_id?: string | null
          dry_run?: boolean
          error_message?: string | null
          executed_at?: string
          id?: string
          talent_email?: string | null
          talent_id?: string
        }
        Relationships: []
      }
      backfill_talents_runs: {
        Row: {
          duration_ms: number
          ended_at: string
          id: string
          result: Json
          started_at: string
        }
        Insert: {
          duration_ms: number
          ended_at: string
          id?: string
          result: Json
          started_at: string
        }
        Update: {
          duration_ms?: number
          ended_at?: string
          id?: string
          result?: Json
          started_at?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string | null
          content: string | null
          created_at: string
          excerpt: string | null
          featured_image: string | null
          formation_tags: string[] | null
          hidden_from_listing: boolean
          id: string
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          scheduled_at: string | null
          slug: string
          status: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          formation_tags?: string[] | null
          hidden_from_listing?: boolean
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          slug: string
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          formation_tags?: string[] | null
          hidden_from_listing?: boolean
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          slug?: string
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts_backup_20260722: {
        Row: {
          author_id: string | null
          content: string | null
          created_at: string | null
          excerpt: string | null
          featured_image: string | null
          formation_tags: string[] | null
          hidden_from_listing: boolean | null
          id: string | null
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          scheduled_at: string | null
          slug: string | null
          status: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          author_id?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          formation_tags?: string[] | null
          hidden_from_listing?: boolean | null
          id?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          slug?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          author_id?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          formation_tags?: string[] | null
          hidden_from_listing?: boolean | null
          id?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          slug?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      blog_topic_proposals: {
        Row: {
          created_at: string
          formation_tags: string[]
          generated_post_id: string | null
          id: string
          kind: string
          rationale: string | null
          status: string
          suggested_slug: string | null
          target_query: string | null
          title: string
          validated_at: string | null
          validated_by: string | null
          validation_comment: string | null
          week_of: string
        }
        Insert: {
          created_at?: string
          formation_tags?: string[]
          generated_post_id?: string | null
          id?: string
          kind: string
          rationale?: string | null
          status?: string
          suggested_slug?: string | null
          target_query?: string | null
          title: string
          validated_at?: string | null
          validated_by?: string | null
          validation_comment?: string | null
          week_of: string
        }
        Update: {
          created_at?: string
          formation_tags?: string[]
          generated_post_id?: string | null
          id?: string
          kind?: string
          rationale?: string | null
          status?: string
          suggested_slug?: string | null
          target_query?: string | null
          title?: string
          validated_at?: string | null
          validated_by?: string | null
          validation_comment?: string | null
          week_of?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_topic_proposals_generated_post_id_fkey"
            columns: ["generated_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_views_daily: {
        Row: {
          id: string
          slug: string
          source: string
          updated_at: string
          view_date: string
          views: number
        }
        Insert: {
          id?: string
          slug: string
          source?: string
          updated_at?: string
          view_date: string
          views?: number
        }
        Update: {
          id?: string
          slug?: string
          source?: string
          updated_at?: string
          view_date?: string
          views?: number
        }
        Relationships: []
      }
      brochure_follow_ups: {
        Row: {
          call_date: string | null
          call_notes: string | null
          call_status: string
          contact_id: string
          created_at: string
          first_call_status: string | null
          id: string
          interaction_id: string | null
          manual_to_follow: boolean
          next_follow_up_date: string | null
          qualification: string | null
          second_call_status: string | null
          updated_at: string
        }
        Insert: {
          call_date?: string | null
          call_notes?: string | null
          call_status?: string
          contact_id: string
          created_at?: string
          first_call_status?: string | null
          id?: string
          interaction_id?: string | null
          manual_to_follow?: boolean
          next_follow_up_date?: string | null
          qualification?: string | null
          second_call_status?: string | null
          updated_at?: string
        }
        Update: {
          call_date?: string | null
          call_notes?: string | null
          call_status?: string
          contact_id?: string
          created_at?: string
          first_call_status?: string | null
          id?: string
          interaction_id?: string | null
          manual_to_follow?: boolean
          next_follow_up_date?: string | null
          qualification?: string | null
          second_call_status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brochure_follow_ups_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brochure_follow_ups_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brochure_follow_ups_interaction_id_fkey"
            columns: ["interaction_id"]
            isOneToOne: true
            referencedRelation: "interactions"
            referencedColumns: ["id"]
          },
        ]
      }
      candidatures: {
        Row: {
          bulletins_urls: string[] | null
          complement_info: string | null
          contact_id: string
          copies_bac_urls: string[] | null
          created_at: string | null
          current_step: number | null
          cv_url: string | null
          discipline_artistique: string | null
          enseignement_debutant: string | null
          equilibre_etudes_pratique: string | null
          heures_pratique_semaine: number | null
          id: string
          inscription_finalisee: boolean | null
          interview_date: string | null
          lettre_motivation_url: string | null
          lettre_recommandation_url: string | null
          majeures: string[] | null
          motivation: string | null
          motivation_weid: string | null
          niveau: string | null
          niveau_pratique: string | null
          niveau_pratique_autre: string | null
          notes_admin: string | null
          objectifs_academiques: string | null
          objectifs_discipline: string | null
          objectifs_professionnels: string | null
          parcoursup_relance: boolean
          profil_details: string | null
          profil_type: string | null
          program: string
          qualite_atout: string | null
          relance_count: number
          relance_envoyee_at: string | null
          relance_par: string | null
          releve_concours_url: string | null
          source_interaction_id: string | null
          source_type: string | null
          specialites: string[] | null
          status: Database["public"]["Enums"]["candidature_status"] | null
          submitted_at: string | null
          tally_submission_id: string | null
          test_maths_date: string | null
          test_maths_passed: boolean | null
          updated_at: string | null
        }
        Insert: {
          bulletins_urls?: string[] | null
          complement_info?: string | null
          contact_id: string
          copies_bac_urls?: string[] | null
          created_at?: string | null
          current_step?: number | null
          cv_url?: string | null
          discipline_artistique?: string | null
          enseignement_debutant?: string | null
          equilibre_etudes_pratique?: string | null
          heures_pratique_semaine?: number | null
          id?: string
          inscription_finalisee?: boolean | null
          interview_date?: string | null
          lettre_motivation_url?: string | null
          lettre_recommandation_url?: string | null
          majeures?: string[] | null
          motivation?: string | null
          motivation_weid?: string | null
          niveau?: string | null
          niveau_pratique?: string | null
          niveau_pratique_autre?: string | null
          notes_admin?: string | null
          objectifs_academiques?: string | null
          objectifs_discipline?: string | null
          objectifs_professionnels?: string | null
          parcoursup_relance?: boolean
          profil_details?: string | null
          profil_type?: string | null
          program: string
          qualite_atout?: string | null
          relance_count?: number
          relance_envoyee_at?: string | null
          relance_par?: string | null
          releve_concours_url?: string | null
          source_interaction_id?: string | null
          source_type?: string | null
          specialites?: string[] | null
          status?: Database["public"]["Enums"]["candidature_status"] | null
          submitted_at?: string | null
          tally_submission_id?: string | null
          test_maths_date?: string | null
          test_maths_passed?: boolean | null
          updated_at?: string | null
        }
        Update: {
          bulletins_urls?: string[] | null
          complement_info?: string | null
          contact_id?: string
          copies_bac_urls?: string[] | null
          created_at?: string | null
          current_step?: number | null
          cv_url?: string | null
          discipline_artistique?: string | null
          enseignement_debutant?: string | null
          equilibre_etudes_pratique?: string | null
          heures_pratique_semaine?: number | null
          id?: string
          inscription_finalisee?: boolean | null
          interview_date?: string | null
          lettre_motivation_url?: string | null
          lettre_recommandation_url?: string | null
          majeures?: string[] | null
          motivation?: string | null
          motivation_weid?: string | null
          niveau?: string | null
          niveau_pratique?: string | null
          niveau_pratique_autre?: string | null
          notes_admin?: string | null
          objectifs_academiques?: string | null
          objectifs_discipline?: string | null
          objectifs_professionnels?: string | null
          parcoursup_relance?: boolean
          profil_details?: string | null
          profil_type?: string | null
          program?: string
          qualite_atout?: string | null
          relance_count?: number
          relance_envoyee_at?: string | null
          relance_par?: string | null
          releve_concours_url?: string | null
          source_interaction_id?: string | null
          source_type?: string | null
          specialites?: string[] | null
          status?: Database["public"]["Enums"]["candidature_status"] | null
          submitted_at?: string | null
          tally_submission_id?: string | null
          test_maths_date?: string | null
          test_maths_passed?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "candidatures_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidatures_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidatures_source_interaction_id_fkey"
            columns: ["source_interaction_id"]
            isOneToOne: false
            referencedRelation: "interactions"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_conversations: {
        Row: {
          answer: string
          created_at: string
          id: string
          lead_captured: boolean
          lead_captured_at: string | null
          lead_proposed: boolean
          lead_type: string | null
          question: string
          session_id: string | null
          theme: string | null
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          lead_captured?: boolean
          lead_captured_at?: string | null
          lead_proposed?: boolean
          lead_type?: string | null
          question: string
          session_id?: string | null
          theme?: string | null
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          lead_captured?: boolean
          lead_captured_at?: string | null
          lead_proposed?: boolean
          lead_type?: string | null
          question?: string
          session_id?: string | null
          theme?: string | null
        }
        Relationships: []
      }
      classe_eleves: {
        Row: {
          classe_id: string
          commentaire: string | null
          created_at: string
          email: string | null
          id: string
          inscription_id: string | null
          lv1: string | null
          lv2: string | null
          nom: string | null
          option_maths: string | null
          prenom: string | null
          source: string
          telephone: string | null
        }
        Insert: {
          classe_id: string
          commentaire?: string | null
          created_at?: string
          email?: string | null
          id?: string
          inscription_id?: string | null
          lv1?: string | null
          lv2?: string | null
          nom?: string | null
          option_maths?: string | null
          prenom?: string | null
          source?: string
          telephone?: string | null
        }
        Update: {
          classe_id?: string
          commentaire?: string | null
          created_at?: string
          email?: string | null
          id?: string
          inscription_id?: string | null
          lv1?: string | null
          lv2?: string | null
          nom?: string | null
          option_maths?: string | null
          prenom?: string | null
          source?: string
          telephone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "classe_eleves_classe_id_fkey"
            columns: ["classe_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classe_eleves_inscription_id_fkey"
            columns: ["inscription_id"]
            isOneToOne: true
            referencedRelation: "inscriptions_finales"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          annee_scolaire: string
          capacite: number
          created_at: string
          id: string
          niveau: string | null
          nom: string
          notes: string | null
          option: string | null
          ordre: number
          programme: string | null
          updated_at: string
        }
        Insert: {
          annee_scolaire?: string
          capacite?: number
          created_at?: string
          id?: string
          niveau?: string | null
          nom: string
          notes?: string | null
          option?: string | null
          ordre?: number
          programme?: string | null
          updated_at?: string
        }
        Update: {
          annee_scolaire?: string
          capacite?: number
          created_at?: string
          id?: string
          niveau?: string | null
          nom?: string
          notes?: string | null
          option?: string | null
          ordre?: number
          programme?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contact_activity_logs: {
        Row: {
          action_type: string
          changed_by: string | null
          contact_id: string
          created_at: string
          id: string
          metadata: Json
          new_value: string | null
          notes: string | null
          old_value: string | null
        }
        Insert: {
          action_type: string
          changed_by?: string | null
          contact_id: string
          created_at?: string
          id?: string
          metadata?: Json
          new_value?: string | null
          notes?: string | null
          old_value?: string | null
        }
        Update: {
          action_type?: string
          changed_by?: string | null
          contact_id?: string
          created_at?: string
          id?: string
          metadata?: Json
          new_value?: string | null
          notes?: string | null
          old_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_activity_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_activity_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_reminders: {
        Row: {
          contact_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          remind_at: string
          reminder_type: string | null
          status: string | null
          title: string
          updated_at: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          remind_at: string
          reminder_type?: string | null
          status?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          remind_at?: string
          reminder_type?: string | null
          status?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_reminders_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_reminders_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_scheduled_activities: {
        Row: {
          activity_type: string
          assigned_to: string | null
          completed_at: string | null
          contact_id: string
          created_at: string
          created_by: string | null
          description: string | null
          duration_minutes: number | null
          id: string
          location: string | null
          scheduled_at: string
          status: string | null
          title: string
          updated_at: string
        }
        Insert: {
          activity_type: string
          assigned_to?: string | null
          completed_at?: string | null
          contact_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          location?: string | null
          scheduled_at: string
          status?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          activity_type?: string
          assigned_to?: string | null
          completed_at?: string | null
          contact_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          location?: string | null
          scheduled_at?: string
          status?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_scheduled_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_scheduled_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_stage_interests: {
        Row: {
          contact_id: string
          created_at: string
          id: string
          interest_level: string
          notes: string | null
          stage_id: string
          updated_at: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          id?: string
          interest_level: string
          notes?: string | null
          stage_id: string
          updated_at?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          id?: string
          interest_level?: string
          notes?: string | null
          stage_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_stage_interests_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_stage_interests_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_stage_interests_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_tasks: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          contact_id: string
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          priority: string | null
          status: string | null
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          contact_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string | null
          status?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          contact_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string | null
          status?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_tasks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_tasks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          artiste_ou_sportif: string | null
          assigned_to: string | null
          backfill_executed_at: string | null
          candidature_reminder_sent_at: string | null
          candidature_reminder_type: string | null
          civilite: string | null
          classe: string | null
          classe_annee: number | null
          code_postal: string | null
          company: string | null
          created_at: string
          date_naissance: string | null
          discipline_artistique: string | null
          email: string
          fbclid: string | null
          first_interaction_at: string | null
          first_name: string
          id: string
          is_priority: boolean
          last_name: string
          lv1: string | null
          lv2: string | null
          lycee_origine: string | null
          meta_ad_id: string | null
          meta_ad_name: string | null
          meta_adset_id: string | null
          meta_adset_name: string | null
          meta_campaign_id: string | null
          meta_campaign_name: string | null
          meta_form_id: string | null
          meta_lead_id: string | null
          meta_placement: string | null
          nature_lead: string | null
          notes: string | null
          original_created_at: string | null
          phone: string | null
          priority_dismissed_at: string | null
          profil: string | null
          programs_interested: string[] | null
          source: string | null
          specialites: string[] | null
          status: string
          tags: string[] | null
          unsubscribed: boolean
          unsubscribed_at: string | null
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          ville: string | null
        }
        Insert: {
          artiste_ou_sportif?: string | null
          assigned_to?: string | null
          backfill_executed_at?: string | null
          candidature_reminder_sent_at?: string | null
          candidature_reminder_type?: string | null
          civilite?: string | null
          classe?: string | null
          classe_annee?: number | null
          code_postal?: string | null
          company?: string | null
          created_at?: string
          date_naissance?: string | null
          discipline_artistique?: string | null
          email: string
          fbclid?: string | null
          first_interaction_at?: string | null
          first_name: string
          id?: string
          is_priority?: boolean
          last_name: string
          lv1?: string | null
          lv2?: string | null
          lycee_origine?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          nature_lead?: string | null
          notes?: string | null
          original_created_at?: string | null
          phone?: string | null
          priority_dismissed_at?: string | null
          profil?: string | null
          programs_interested?: string[] | null
          source?: string | null
          specialites?: string[] | null
          status?: string
          tags?: string[] | null
          unsubscribed?: boolean
          unsubscribed_at?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          ville?: string | null
        }
        Update: {
          artiste_ou_sportif?: string | null
          assigned_to?: string | null
          backfill_executed_at?: string | null
          candidature_reminder_sent_at?: string | null
          candidature_reminder_type?: string | null
          civilite?: string | null
          classe?: string | null
          classe_annee?: number | null
          code_postal?: string | null
          company?: string | null
          created_at?: string
          date_naissance?: string | null
          discipline_artistique?: string | null
          email?: string
          fbclid?: string | null
          first_interaction_at?: string | null
          first_name?: string
          id?: string
          is_priority?: boolean
          last_name?: string
          lv1?: string | null
          lv2?: string | null
          lycee_origine?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          nature_lead?: string | null
          notes?: string | null
          original_created_at?: string | null
          phone?: string | null
          priority_dismissed_at?: string | null
          profil?: string | null
          programs_interested?: string[] | null
          source?: string | null
          specialites?: string[] | null
          status?: string
          tags?: string[] | null
          unsubscribed?: boolean
          unsubscribed_at?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          ville?: string | null
        }
        Relationships: []
      }
      contacts_backup_20260513: {
        Row: {
          assigned_to: string | null
          civilite: string | null
          classe: string | null
          code_postal: string | null
          company: string | null
          created_at: string | null
          date_naissance: string | null
          discipline_artistique: string | null
          email: string | null
          fbclid: string | null
          first_interaction_at: string | null
          first_name: string | null
          id: string | null
          last_name: string | null
          lv1: string | null
          lv2: string | null
          lycee_origine: string | null
          meta_ad_id: string | null
          meta_ad_name: string | null
          meta_adset_id: string | null
          meta_adset_name: string | null
          meta_campaign_id: string | null
          meta_campaign_name: string | null
          meta_form_id: string | null
          meta_lead_id: string | null
          meta_placement: string | null
          notes: string | null
          phone: string | null
          profil: string | null
          programs_interested: string[] | null
          source: string | null
          specialites: string[] | null
          status: string | null
          tags: string[] | null
          unsubscribed: boolean | null
          unsubscribed_at: string | null
          updated_at: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          ville: string | null
        }
        Insert: {
          assigned_to?: string | null
          civilite?: string | null
          classe?: string | null
          code_postal?: string | null
          company?: string | null
          created_at?: string | null
          date_naissance?: string | null
          discipline_artistique?: string | null
          email?: string | null
          fbclid?: string | null
          first_interaction_at?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          lv1?: string | null
          lv2?: string | null
          lycee_origine?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          notes?: string | null
          phone?: string | null
          profil?: string | null
          programs_interested?: string[] | null
          source?: string | null
          specialites?: string[] | null
          status?: string | null
          tags?: string[] | null
          unsubscribed?: boolean | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          ville?: string | null
        }
        Update: {
          assigned_to?: string | null
          civilite?: string | null
          classe?: string | null
          code_postal?: string | null
          company?: string | null
          created_at?: string | null
          date_naissance?: string | null
          discipline_artistique?: string | null
          email?: string | null
          fbclid?: string | null
          first_interaction_at?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          lv1?: string | null
          lv2?: string | null
          lycee_origine?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          notes?: string | null
          phone?: string | null
          profil?: string | null
          programs_interested?: string[] | null
          source?: string | null
          specialites?: string[] | null
          status?: string | null
          tags?: string[] | null
          unsubscribed?: boolean | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          ville?: string | null
        }
        Relationships: []
      }
      crm_talents: {
        Row: {
          artiste_ou_sportif: string | null
          boucle_mail: string | null
          commentaire: string | null
          commentaire_francois: string | null
          commentaires: string | null
          contact_id: string | null
          created_at: string
          data_quality_issue: string | null
          date_contact: string | null
          date_next_step: string | null
          dernier_contact: string | null
          discipline: string | null
          email: string | null
          id: string
          interactions_count: number
          last_activity_at: string | null
          meta_ad_id: string | null
          meta_ad_name: string | null
          meta_adset_id: string | null
          meta_adset_name: string | null
          meta_campaign_id: string | null
          meta_campaign_name: string | null
          meta_form_id: string | null
          meta_lead_id: string | null
          meta_placement: string | null
          meta_submission_date: string | null
          nature_lead: string | null
          next_step: string | null
          niveau_etudes: string | null
          nom: string | null
          prenom: string | null
          priorite: string | null
          qualification: string | null
          quelle_classe: string | null
          reactivated_at: string | null
          source: string | null
          statut_contact: string | null
          telephone: string | null
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          artiste_ou_sportif?: string | null
          boucle_mail?: string | null
          commentaire?: string | null
          commentaire_francois?: string | null
          commentaires?: string | null
          contact_id?: string | null
          created_at?: string
          data_quality_issue?: string | null
          date_contact?: string | null
          date_next_step?: string | null
          dernier_contact?: string | null
          discipline?: string | null
          email?: string | null
          id?: string
          interactions_count?: number
          last_activity_at?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          meta_submission_date?: string | null
          nature_lead?: string | null
          next_step?: string | null
          niveau_etudes?: string | null
          nom?: string | null
          prenom?: string | null
          priorite?: string | null
          qualification?: string | null
          quelle_classe?: string | null
          reactivated_at?: string | null
          source?: string | null
          statut_contact?: string | null
          telephone?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          artiste_ou_sportif?: string | null
          boucle_mail?: string | null
          commentaire?: string | null
          commentaire_francois?: string | null
          commentaires?: string | null
          contact_id?: string | null
          created_at?: string
          data_quality_issue?: string | null
          date_contact?: string | null
          date_next_step?: string | null
          dernier_contact?: string | null
          discipline?: string | null
          email?: string | null
          id?: string
          interactions_count?: number
          last_activity_at?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          meta_submission_date?: string | null
          nature_lead?: string | null
          next_step?: string | null
          niveau_etudes?: string | null
          nom?: string | null
          prenom?: string | null
          priorite?: string | null
          qualification?: string | null
          quelle_classe?: string | null
          reactivated_at?: string | null
          source?: string | null
          statut_contact?: string | null
          telephone?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      crm_talents_backup_20260513: {
        Row: {
          artiste_ou_sportif: string | null
          boucle_mail: string | null
          commentaire: string | null
          commentaire_francois: string | null
          commentaires: string | null
          contact_id: string | null
          created_at: string | null
          date_contact: string | null
          date_next_step: string | null
          dernier_contact: string | null
          discipline: string | null
          email: string | null
          id: string | null
          meta_ad_id: string | null
          meta_ad_name: string | null
          meta_adset_id: string | null
          meta_adset_name: string | null
          meta_campaign_id: string | null
          meta_campaign_name: string | null
          meta_form_id: string | null
          meta_lead_id: string | null
          meta_placement: string | null
          meta_submission_date: string | null
          nature_lead: string | null
          next_step: string | null
          niveau_etudes: string | null
          nom: string | null
          prenom: string | null
          priorite: string | null
          qualification: string | null
          quelle_classe: string | null
          source: string | null
          statut_contact: string | null
          telephone: string | null
          updated_at: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          artiste_ou_sportif?: string | null
          boucle_mail?: string | null
          commentaire?: string | null
          commentaire_francois?: string | null
          commentaires?: string | null
          contact_id?: string | null
          created_at?: string | null
          date_contact?: string | null
          date_next_step?: string | null
          dernier_contact?: string | null
          discipline?: string | null
          email?: string | null
          id?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          meta_submission_date?: string | null
          nature_lead?: string | null
          next_step?: string | null
          niveau_etudes?: string | null
          nom?: string | null
          prenom?: string | null
          priorite?: string | null
          qualification?: string | null
          quelle_classe?: string | null
          source?: string | null
          statut_contact?: string | null
          telephone?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          artiste_ou_sportif?: string | null
          boucle_mail?: string | null
          commentaire?: string | null
          commentaire_francois?: string | null
          commentaires?: string | null
          contact_id?: string | null
          created_at?: string | null
          date_contact?: string | null
          date_next_step?: string | null
          dernier_contact?: string | null
          discipline?: string | null
          email?: string | null
          id?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          meta_submission_date?: string | null
          nature_lead?: string | null
          next_step?: string | null
          niveau_etudes?: string | null
          nom?: string | null
          prenom?: string | null
          priorite?: string | null
          qualification?: string | null
          quelle_classe?: string | null
          source?: string | null
          statut_contact?: string | null
          telephone?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      email_attachments: {
        Row: {
          created_at: string
          id: string
          mime_type: string
          name: string
          size_bytes: number
          storage_path: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          mime_type?: string
          name: string
          size_bytes: number
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          mime_type?: string
          name?: string
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      email_campaign_recipients: {
        Row: {
          bounce_reason: string | null
          bounce_type: string | null
          bounced_at: string | null
          campaign_id: string
          click_count: number
          clicked_at: string | null
          clicked_urls: Json
          complained_at: string | null
          contact_id: string | null
          created_at: string
          delivered_at: string | null
          email: string
          error_message: string | null
          id: string
          last_clicked_at: string | null
          last_clicked_url: string | null
          last_opened_at: string | null
          next_retry_at: string | null
          open_count: number
          opened_at: string | null
          personalization_data: Json
          resend_email_id: string | null
          retry_count: number
          sent_at: string | null
          status: string
          unsubscribe_token: string | null
          updated_at: string
        }
        Insert: {
          bounce_reason?: string | null
          bounce_type?: string | null
          bounced_at?: string | null
          campaign_id: string
          click_count?: number
          clicked_at?: string | null
          clicked_urls?: Json
          complained_at?: string | null
          contact_id?: string | null
          created_at?: string
          delivered_at?: string | null
          email: string
          error_message?: string | null
          id?: string
          last_clicked_at?: string | null
          last_clicked_url?: string | null
          last_opened_at?: string | null
          next_retry_at?: string | null
          open_count?: number
          opened_at?: string | null
          personalization_data?: Json
          resend_email_id?: string | null
          retry_count?: number
          sent_at?: string | null
          status?: string
          unsubscribe_token?: string | null
          updated_at?: string
        }
        Update: {
          bounce_reason?: string | null
          bounce_type?: string | null
          bounced_at?: string | null
          campaign_id?: string
          click_count?: number
          clicked_at?: string | null
          clicked_urls?: Json
          complained_at?: string | null
          contact_id?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string
          error_message?: string | null
          id?: string
          last_clicked_at?: string | null
          last_clicked_url?: string | null
          last_opened_at?: string | null
          next_retry_at?: string | null
          open_count?: number
          opened_at?: string | null
          personalization_data?: Json
          resend_email_id?: string | null
          retry_count?: number
          sent_at?: string | null
          status?: string
          unsubscribe_token?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecr_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ecr_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaigns: {
        Row: {
          body_text: string
          bounce_count: number
          clicked_count: number
          complained_count: number
          created_at: string
          created_by: string | null
          delivered_count: number
          from_email: string
          from_name: string
          id: string
          include_rdv_card: boolean
          manual_emails: string[] | null
          manual_recipient_ids: string[] | null
          name: string
          opened_count: number
          recipient_count: number
          reply_to: string
          scheduled_at: string | null
          segment_filters: Json
          send_interval_seconds: number | null
          sending_started_at: string | null
          sent_at: string | null
          status: string
          subject: string
          test_sent_at: string | null
          throttle_per_minute: number
          unsubscribe_count: number
          updated_at: string
          wrapper_variant: string | null
        }
        Insert: {
          body_text?: string
          bounce_count?: number
          clicked_count?: number
          complained_count?: number
          created_at?: string
          created_by?: string | null
          delivered_count?: number
          from_email?: string
          from_name?: string
          id?: string
          include_rdv_card?: boolean
          manual_emails?: string[] | null
          manual_recipient_ids?: string[] | null
          name: string
          opened_count?: number
          recipient_count?: number
          reply_to?: string
          scheduled_at?: string | null
          segment_filters?: Json
          send_interval_seconds?: number | null
          sending_started_at?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          test_sent_at?: string | null
          throttle_per_minute?: number
          unsubscribe_count?: number
          updated_at?: string
          wrapper_variant?: string | null
        }
        Update: {
          body_text?: string
          bounce_count?: number
          clicked_count?: number
          complained_count?: number
          created_at?: string
          created_by?: string | null
          delivered_count?: number
          from_email?: string
          from_name?: string
          id?: string
          include_rdv_card?: boolean
          manual_emails?: string[] | null
          manual_recipient_ids?: string[] | null
          name?: string
          opened_count?: number
          recipient_count?: number
          reply_to?: string
          scheduled_at?: string | null
          segment_filters?: Json
          send_interval_seconds?: number | null
          sending_started_at?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          test_sent_at?: string | null
          throttle_per_minute?: number
          unsubscribe_count?: number
          updated_at?: string
          wrapper_variant?: string | null
        }
        Relationships: []
      }
      email_events: {
        Row: {
          bounced_at: string | null
          campaign_id: string | null
          click_count: number | null
          clicked_at: string | null
          complained_at: string | null
          contact_id: string
          created_at: string | null
          delivered_at: string | null
          email_type: string
          error_message: string | null
          id: string
          last_clicked_at: string | null
          last_opened_at: string | null
          open_count: number | null
          opened_at: string | null
          program: string | null
          recipient_email: string | null
          resend_email_id: string | null
          sent_at: string | null
          status: string | null
          subject: string | null
        }
        Insert: {
          bounced_at?: string | null
          campaign_id?: string | null
          click_count?: number | null
          clicked_at?: string | null
          complained_at?: string | null
          contact_id: string
          created_at?: string | null
          delivered_at?: string | null
          email_type: string
          error_message?: string | null
          id?: string
          last_clicked_at?: string | null
          last_opened_at?: string | null
          open_count?: number | null
          opened_at?: string | null
          program?: string | null
          recipient_email?: string | null
          resend_email_id?: string | null
          sent_at?: string | null
          status?: string | null
          subject?: string | null
        }
        Update: {
          bounced_at?: string | null
          campaign_id?: string | null
          click_count?: number | null
          clicked_at?: string | null
          complained_at?: string | null
          contact_id?: string
          created_at?: string | null
          delivered_at?: string | null
          email_type?: string
          error_message?: string | null
          id?: string
          last_clicked_at?: string | null
          last_opened_at?: string | null
          open_count?: number | null
          opened_at?: string | null
          program?: string | null
          recipient_email?: string | null
          resend_email_id?: string | null
          sent_at?: string | null
          status?: string | null
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      email_open_history: {
        Row: {
          created_at: string
          email_event_id: string
          event_type: string
          id: string
          ip_address: string | null
          link_url: string | null
          occurred_at: string
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          email_event_id: string
          event_type: string
          id?: string
          ip_address?: string | null
          link_url?: string | null
          occurred_at?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email_event_id?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          link_url?: string | null
          occurred_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_open_history_email_event_id_fkey"
            columns: ["email_event_id"]
            isOneToOne: false
            referencedRelation: "email_events"
            referencedColumns: ["id"]
          },
        ]
      }
      email_reminders: {
        Row: {
          contact_id: string
          created_at: string
          email_type: string
          error_message: string | null
          id: string
          metadata: Json | null
          original_email_event_id: string | null
          program: string | null
          reminder_type: string
          resend_email_id: string | null
          scheduled_at: string | null
          sent_at: string | null
          status: string
          trigger_reason: string | null
          updated_at: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          email_type: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          original_email_event_id?: string | null
          program?: string | null
          reminder_type?: string
          resend_email_id?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          trigger_reason?: string | null
          updated_at?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          email_type?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          original_email_event_id?: string | null
          program?: string | null
          reminder_type?: string
          resend_email_id?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          trigger_reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_reminders_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_reminders_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_reminders_original_email_event_id_fkey"
            columns: ["original_email_event_id"]
            isOneToOne: false
            referencedRelation: "email_events"
            referencedColumns: ["id"]
          },
        ]
      }
      email_template_attachments: {
        Row: {
          attachment_id: string
          created_at: string
          template_id: string
        }
        Insert: {
          attachment_id: string
          created_at?: string
          template_id: string
        }
        Update: {
          attachment_id?: string
          created_at?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_template_attachments_attachment_id_fkey"
            columns: ["attachment_id"]
            isOneToOne: false
            referencedRelation: "email_attachments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_template_attachments_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      email_template_settings: {
        Row: {
          footer_address: string
          greeting_template: string
          id: string
          signature_html: string
          updated_at: string
        }
        Insert: {
          footer_address?: string
          greeting_template?: string
          id?: string
          signature_html?: string
          updated_at?: string
        }
        Update: {
          footer_address?: string
          greeting_template?: string
          id?: string
          signature_html?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body_html: string | null
          body_md: string | null
          category: string
          created_at: string
          html_content: string
          id: string
          include_rdv_card: boolean
          is_system: boolean
          name: string
          status: string
          subject: string
          updated_at: string
          use_auto_wrapper: boolean
          variables: Json | null
          wrapper_variant: string | null
        }
        Insert: {
          body_html?: string | null
          body_md?: string | null
          category?: string
          created_at?: string
          html_content: string
          id?: string
          include_rdv_card?: boolean
          is_system?: boolean
          name: string
          status?: string
          subject: string
          updated_at?: string
          use_auto_wrapper?: boolean
          variables?: Json | null
          wrapper_variant?: string | null
        }
        Update: {
          body_html?: string | null
          body_md?: string | null
          category?: string
          created_at?: string
          html_content?: string
          id?: string
          include_rdv_card?: boolean
          is_system?: boolean
          name?: string
          status?: string
          subject?: string
          updated_at?: string
          use_auto_wrapper?: boolean
          variables?: Json | null
          wrapper_variant?: string | null
        }
        Relationships: []
      }
      email_unsubscribes: {
        Row: {
          contact_id: string | null
          created_at: string
          email: string
          id: string
          reason: string | null
          source: string
          source_campaign_id: string | null
          unsubscribed_at: string
        }
        Insert: {
          contact_id?: string | null
          created_at?: string
          email: string
          id?: string
          reason?: string | null
          source?: string
          source_campaign_id?: string | null
          unsubscribed_at?: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          email?: string
          id?: string
          reason?: string | null
          source?: string
          source_campaign_id?: string | null
          unsubscribed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_unsubscribes_source_campaign_id_fkey"
            columns: ["source_campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eu_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eu_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      email_workflow_executions: {
        Row: {
          completed_at: string | null
          contact_id: string
          context: Json | null
          created_at: string
          current_node_id: string | null
          error_message: string | null
          id: string
          next_execution_at: string | null
          started_at: string
          status: string
          updated_at: string
          workflow_id: string
        }
        Insert: {
          completed_at?: string | null
          contact_id: string
          context?: Json | null
          created_at?: string
          current_node_id?: string | null
          error_message?: string | null
          id?: string
          next_execution_at?: string | null
          started_at?: string
          status?: string
          updated_at?: string
          workflow_id: string
        }
        Update: {
          completed_at?: string | null
          contact_id?: string
          context?: Json | null
          created_at?: string
          current_node_id?: string | null
          error_message?: string | null
          id?: string
          next_execution_at?: string | null
          started_at?: string
          status?: string
          updated_at?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_workflow_executions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_workflow_executions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_workflow_executions_current_node_id_fkey"
            columns: ["current_node_id"]
            isOneToOne: false
            referencedRelation: "email_workflow_nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_workflow_executions_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "email_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      email_workflow_nodes: {
        Row: {
          branch_type: string | null
          created_at: string
          id: string
          node_data: Json
          node_type: string
          parent_node_id: string | null
          position_x: number
          position_y: number
          sort_order: number | null
          updated_at: string
          workflow_id: string
        }
        Insert: {
          branch_type?: string | null
          created_at?: string
          id?: string
          node_data?: Json
          node_type: string
          parent_node_id?: string | null
          position_x?: number
          position_y?: number
          sort_order?: number | null
          updated_at?: string
          workflow_id: string
        }
        Update: {
          branch_type?: string | null
          created_at?: string
          id?: string
          node_data?: Json
          node_type?: string
          parent_node_id?: string | null
          position_x?: number
          position_y?: number
          sort_order?: number | null
          updated_at?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_workflow_nodes_parent_node_id_fkey"
            columns: ["parent_node_id"]
            isOneToOne: false
            referencedRelation: "email_workflow_nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_workflow_nodes_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "email_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      email_workflows: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          trigger_jpo_date_id: string | null
          trigger_program: string | null
          trigger_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          trigger_jpo_date_id?: string | null
          trigger_program?: string | null
          trigger_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          trigger_jpo_date_id?: string | null
          trigger_program?: string | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_workflows_trigger_jpo_date_id_fkey"
            columns: ["trigger_jpo_date_id"]
            isOneToOne: false
            referencedRelation: "jpo_dates"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          contact_id: string
          created_at: string
          formation_id: string
          id: string
          notes: string | null
          payment_status: string | null
          status: string
          updated_at: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          formation_id: string
          id?: string
          notes?: string | null
          payment_status?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          formation_id?: string
          id?: string
          notes?: string | null
          payment_status?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_formation_id_fkey"
            columns: ["formation_id"]
            isOneToOne: false
            referencedRelation: "formations"
            referencedColumns: ["id"]
          },
        ]
      }
      evenements: {
        Row: {
          allow_registration: boolean
          created_at: string
          date_evenement: string
          id: string
          photo: string | null
          resume: string | null
          slug: string
          status: string
          titre: string
          type_evenement: string
          updated_at: string
        }
        Insert: {
          allow_registration?: boolean
          created_at?: string
          date_evenement: string
          id?: string
          photo?: string | null
          resume?: string | null
          slug: string
          status?: string
          titre: string
          type_evenement: string
          updated_at?: string
        }
        Update: {
          allow_registration?: boolean
          created_at?: string
          date_evenement?: string
          id?: string
          photo?: string | null
          resume?: string | null
          slug?: string
          status?: string
          titre?: string
          type_evenement?: string
          updated_at?: string
        }
        Relationships: []
      }
      formations: {
        Row: {
          created_at: string
          description: string | null
          duration: string | null
          end_date: string | null
          featured_image: string | null
          id: string
          max_students: number | null
          name: string
          price: number | null
          slug: string
          start_date: string | null
          status: string
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration?: string | null
          end_date?: string | null
          featured_image?: string | null
          id?: string
          max_students?: number | null
          name: string
          price?: number | null
          slug: string
          start_date?: string | null
          status?: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration?: string | null
          end_date?: string | null
          featured_image?: string | null
          id?: string
          max_students?: number | null
          name?: string
          price?: number | null
          slug?: string
          start_date?: string | null
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      gmail_oauth_tokens: {
        Row: {
          access_token: string
          created_at: string
          email: string
          history_id: string | null
          id: string
          is_active: boolean | null
          refresh_token: string
          token_expiry: string
          updated_at: string
          user_id: string
          watch_expiration: string | null
        }
        Insert: {
          access_token: string
          created_at?: string
          email: string
          history_id?: string | null
          id?: string
          is_active?: boolean | null
          refresh_token: string
          token_expiry: string
          updated_at?: string
          user_id: string
          watch_expiration?: string | null
        }
        Update: {
          access_token?: string
          created_at?: string
          email?: string
          history_id?: string | null
          id?: string
          is_active?: boolean | null
          refresh_token?: string
          token_expiry?: string
          updated_at?: string
          user_id?: string
          watch_expiration?: string | null
        }
        Relationships: []
      }
      hr_applications: {
        Row: {
          comments: string | null
          contact_id: string
          created_at: string | null
          cv_url: string
          id: string
          motivation: string | null
          notes_admin: string | null
          position_type: string | null
          qualifications: string | null
          status: Database["public"]["Enums"]["hr_status"] | null
          tally_submission_id: string | null
          updated_at: string | null
        }
        Insert: {
          comments?: string | null
          contact_id: string
          created_at?: string | null
          cv_url: string
          id?: string
          motivation?: string | null
          notes_admin?: string | null
          position_type?: string | null
          qualifications?: string | null
          status?: Database["public"]["Enums"]["hr_status"] | null
          tally_submission_id?: string | null
          updated_at?: string | null
        }
        Update: {
          comments?: string | null
          contact_id?: string
          created_at?: string | null
          cv_url?: string
          id?: string
          motivation?: string | null
          notes_admin?: string | null
          position_type?: string | null
          qualifications?: string | null
          status?: Database["public"]["Enums"]["hr_status"] | null
          tally_submission_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hr_applications_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_applications_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      inbox_emails: {
        Row: {
          assigned_to: string | null
          attachments: Json | null
          body_html: string | null
          body_text: string | null
          candidature_id: string | null
          contact_id: string | null
          created_at: string
          direction: string
          from_email: string
          from_name: string | null
          gmail_labels: Json | null
          gmail_message_id: string | null
          id: string
          in_reply_to: string | null
          is_archived: boolean
          raw_payload: Json | null
          received_at: string
          recipient_email: string | null
          replied_at: string | null
          reply_email_event_id: string | null
          resend_email_id: string | null
          sender_user_id: string | null
          status: string
          subject: string | null
          thread_id: string | null
          to_email: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          attachments?: Json | null
          body_html?: string | null
          body_text?: string | null
          candidature_id?: string | null
          contact_id?: string | null
          created_at?: string
          direction?: string
          from_email: string
          from_name?: string | null
          gmail_labels?: Json | null
          gmail_message_id?: string | null
          id?: string
          in_reply_to?: string | null
          is_archived?: boolean
          raw_payload?: Json | null
          received_at?: string
          recipient_email?: string | null
          replied_at?: string | null
          reply_email_event_id?: string | null
          resend_email_id?: string | null
          sender_user_id?: string | null
          status?: string
          subject?: string | null
          thread_id?: string | null
          to_email: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          attachments?: Json | null
          body_html?: string | null
          body_text?: string | null
          candidature_id?: string | null
          contact_id?: string | null
          created_at?: string
          direction?: string
          from_email?: string
          from_name?: string | null
          gmail_labels?: Json | null
          gmail_message_id?: string | null
          id?: string
          in_reply_to?: string | null
          is_archived?: boolean
          raw_payload?: Json | null
          received_at?: string
          recipient_email?: string | null
          replied_at?: string | null
          reply_email_event_id?: string | null
          resend_email_id?: string | null
          sender_user_id?: string | null
          status?: string
          subject?: string | null
          thread_id?: string | null
          to_email?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inbox_emails_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbox_emails_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbox_emails_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbox_emails_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbox_emails_reply_email_event_id_fkey"
            columns: ["reply_email_event_id"]
            isOneToOne: false
            referencedRelation: "email_events"
            referencedColumns: ["id"]
          },
        ]
      }
      inscriptions_finales: {
        Row: {
          adresse: string
          bourse_decidee_le: string | null
          bourse_decidee_par: string | null
          bourse_montant_cents: number | null
          bourse_motif: string | null
          bourse_type: string | null
          civilite: string | null
          code_postal: string | null
          commentaires: string | null
          contact_id: string | null
          created_at: string | null
          date_naissance: string
          email: string
          etablissement_actuel: string | null
          frais_scolarite_cents: number | null
          frais_scolarite_notes: string | null
          id: string
          lieu_naissance: string
          lv1: string | null
          lv2: string | null
          majeures_interets: string[] | null
          mention_bac: string | null
          niveau_inscription: string | null
          nom: string
          option_choisie: string | null
          option_maths_cube: string | null
          parent1_civilite: string | null
          parent1_email: string | null
          parent1_nom: string | null
          parent1_prenom: string | null
          parent1_profession: string | null
          parent1_telephone: string | null
          parent2_civilite: string | null
          parent2_email: string | null
          parent2_nom: string | null
          parent2_prenom: string | null
          parent2_profession: string | null
          parent2_telephone: string | null
          passions: string | null
          photo_identite_url: string | null
          prenom: string
          programme: string
          referent_email: string | null
          referent_nom: string | null
          referent_prenom: string | null
          referent_telephone: string | null
          status: string
          structure_sport_art: string | null
          taille_tshirt: string | null
          tarif_reference_cents: number | null
          telephone: string | null
          updated_at: string | null
          ville: string | null
        }
        Insert: {
          adresse: string
          bourse_decidee_le?: string | null
          bourse_decidee_par?: string | null
          bourse_montant_cents?: number | null
          bourse_motif?: string | null
          bourse_type?: string | null
          civilite?: string | null
          code_postal?: string | null
          commentaires?: string | null
          contact_id?: string | null
          created_at?: string | null
          date_naissance: string
          email: string
          etablissement_actuel?: string | null
          frais_scolarite_cents?: number | null
          frais_scolarite_notes?: string | null
          id?: string
          lieu_naissance: string
          lv1?: string | null
          lv2?: string | null
          majeures_interets?: string[] | null
          mention_bac?: string | null
          niveau_inscription?: string | null
          nom: string
          option_choisie?: string | null
          option_maths_cube?: string | null
          parent1_civilite?: string | null
          parent1_email?: string | null
          parent1_nom?: string | null
          parent1_prenom?: string | null
          parent1_profession?: string | null
          parent1_telephone?: string | null
          parent2_civilite?: string | null
          parent2_email?: string | null
          parent2_nom?: string | null
          parent2_prenom?: string | null
          parent2_profession?: string | null
          parent2_telephone?: string | null
          passions?: string | null
          photo_identite_url?: string | null
          prenom: string
          programme: string
          referent_email?: string | null
          referent_nom?: string | null
          referent_prenom?: string | null
          referent_telephone?: string | null
          status?: string
          structure_sport_art?: string | null
          taille_tshirt?: string | null
          tarif_reference_cents?: number | null
          telephone?: string | null
          updated_at?: string | null
          ville?: string | null
        }
        Update: {
          adresse?: string
          bourse_decidee_le?: string | null
          bourse_decidee_par?: string | null
          bourse_montant_cents?: number | null
          bourse_motif?: string | null
          bourse_type?: string | null
          civilite?: string | null
          code_postal?: string | null
          commentaires?: string | null
          contact_id?: string | null
          created_at?: string | null
          date_naissance?: string
          email?: string
          etablissement_actuel?: string | null
          frais_scolarite_cents?: number | null
          frais_scolarite_notes?: string | null
          id?: string
          lieu_naissance?: string
          lv1?: string | null
          lv2?: string | null
          majeures_interets?: string[] | null
          mention_bac?: string | null
          niveau_inscription?: string | null
          nom?: string
          option_choisie?: string | null
          option_maths_cube?: string | null
          parent1_civilite?: string | null
          parent1_email?: string | null
          parent1_nom?: string | null
          parent1_prenom?: string | null
          parent1_profession?: string | null
          parent1_telephone?: string | null
          parent2_civilite?: string | null
          parent2_email?: string | null
          parent2_nom?: string | null
          parent2_prenom?: string | null
          parent2_profession?: string | null
          parent2_telephone?: string | null
          passions?: string | null
          photo_identite_url?: string | null
          prenom?: string
          programme?: string
          referent_email?: string | null
          referent_nom?: string | null
          referent_prenom?: string | null
          referent_telephone?: string | null
          status?: string
          structure_sport_art?: string | null
          taille_tshirt?: string | null
          tarif_reference_cents?: number | null
          telephone?: string | null
          updated_at?: string | null
          ville?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inscriptions_finales_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inscriptions_finales_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      inscriptions_finales_echeances: {
        Row: {
          created_at: string
          date_echeance: string | null
          date_paiement: string | null
          id: string
          inscription_id: string
          libelle: string
          montant_cents: number | null
          ordre: number
          paye: boolean
          pourcentage: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          date_echeance?: string | null
          date_paiement?: string | null
          id?: string
          inscription_id: string
          libelle?: string
          montant_cents?: number | null
          ordre?: number
          paye?: boolean
          pourcentage?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_echeance?: string | null
          date_paiement?: string | null
          id?: string
          inscription_id?: string
          libelle?: string
          montant_cents?: number | null
          ordre?: number
          paye?: boolean
          pourcentage?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inscriptions_finales_echeances_inscription_id_fkey"
            columns: ["inscription_id"]
            isOneToOne: false
            referencedRelation: "inscriptions_finales"
            referencedColumns: ["id"]
          },
        ]
      }
      interactions: {
        Row: {
          attended: boolean | null
          call_confirmed: boolean | null
          call_confirmed_at: string | null
          call_notes: string | null
          comments: string | null
          confirmation_token: string | null
          confirmation_token_expires_at: string | null
          contact_id: string
          created_at: string | null
          event_date: string | null
          event_type: string | null
          fbclid: string | null
          form_source: string | null
          id: string
          interaction_type: string
          majeures_choisies: string[] | null
          needs_expressed: string | null
          no_response: boolean | null
          program: string | null
          raw_data: Json | null
          reminder_response_at: string | null
          reminder_sent_at: string | null
          student_level: string | null
          submitted_at: string | null
          user_type: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          attended?: boolean | null
          call_confirmed?: boolean | null
          call_confirmed_at?: string | null
          call_notes?: string | null
          comments?: string | null
          confirmation_token?: string | null
          confirmation_token_expires_at?: string | null
          contact_id: string
          created_at?: string | null
          event_date?: string | null
          event_type?: string | null
          fbclid?: string | null
          form_source?: string | null
          id?: string
          interaction_type: string
          majeures_choisies?: string[] | null
          needs_expressed?: string | null
          no_response?: boolean | null
          program?: string | null
          raw_data?: Json | null
          reminder_response_at?: string | null
          reminder_sent_at?: string | null
          student_level?: string | null
          submitted_at?: string | null
          user_type?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          attended?: boolean | null
          call_confirmed?: boolean | null
          call_confirmed_at?: string | null
          call_notes?: string | null
          comments?: string | null
          confirmation_token?: string | null
          confirmation_token_expires_at?: string | null
          contact_id?: string
          created_at?: string | null
          event_date?: string | null
          event_type?: string | null
          fbclid?: string | null
          form_source?: string | null
          id?: string
          interaction_type?: string
          majeures_choisies?: string[] | null
          needs_expressed?: string | null
          no_response?: boolean | null
          program?: string | null
          raw_data?: Json | null
          reminder_response_at?: string | null
          reminder_sent_at?: string | null
          student_level?: string | null
          submitted_at?: string | null
          user_type?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "interactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      jpo_dates: {
        Row: {
          allow_registration: boolean
          created_at: string
          date_evenement: string
          description: string | null
          event_type: string
          excluded_programs: string[]
          heure_debut: string | null
          heure_fin: string | null
          id: string
          is_active: boolean | null
          lieu: string | null
          max_participants: number | null
          program: string | null
          updated_at: string
        }
        Insert: {
          allow_registration?: boolean
          created_at?: string
          date_evenement: string
          description?: string | null
          event_type?: string
          excluded_programs?: string[]
          heure_debut?: string | null
          heure_fin?: string | null
          id?: string
          is_active?: boolean | null
          lieu?: string | null
          max_participants?: number | null
          program?: string | null
          updated_at?: string
        }
        Update: {
          allow_registration?: boolean
          created_at?: string
          date_evenement?: string
          description?: string | null
          event_type?: string
          excluded_programs?: string[]
          heure_debut?: string | null
          heure_fin?: string | null
          id?: string
          is_active?: boolean | null
          lieu?: string | null
          max_participants?: number | null
          program?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      khube_candidates: {
        Row: {
          acceptation: string | null
          annee: number | null
          approche: boolean
          created_at: string
          ecole_integree: string | null
          est_historique: boolean
          id: string
          maths_appro: boolean | null
          nom: string
          note_cg_eml: number | null
          note_cg_essec: number | null
          note_esh_escp: number | null
          note_esh_essec: number | null
          note_lva: number | null
          note_lvb: number | null
          note_maths_edhec: number | null
          note_maths_em: number | null
          note_maths1: number | null
          note_maths2: number | null
          note_synthese: number | null
          notes_admin: string | null
          prenom: string | null
          prepa_origine: string | null
          proposition: string | null
          updated_at: string
        }
        Insert: {
          acceptation?: string | null
          annee?: number | null
          approche?: boolean
          created_at?: string
          ecole_integree?: string | null
          est_historique?: boolean
          id?: string
          maths_appro?: boolean | null
          nom: string
          note_cg_eml?: number | null
          note_cg_essec?: number | null
          note_esh_escp?: number | null
          note_esh_essec?: number | null
          note_lva?: number | null
          note_lvb?: number | null
          note_maths_edhec?: number | null
          note_maths_em?: number | null
          note_maths1?: number | null
          note_maths2?: number | null
          note_synthese?: number | null
          notes_admin?: string | null
          prenom?: string | null
          prepa_origine?: string | null
          proposition?: string | null
          updated_at?: string
        }
        Update: {
          acceptation?: string | null
          annee?: number | null
          approche?: boolean
          created_at?: string
          ecole_integree?: string | null
          est_historique?: boolean
          id?: string
          maths_appro?: boolean | null
          nom?: string
          note_cg_eml?: number | null
          note_cg_essec?: number | null
          note_esh_escp?: number | null
          note_esh_essec?: number | null
          note_lva?: number | null
          note_lvb?: number | null
          note_maths_edhec?: number | null
          note_maths_em?: number | null
          note_maths1?: number | null
          note_maths2?: number | null
          note_synthese?: number | null
          notes_admin?: string | null
          prenom?: string | null
          prepa_origine?: string | null
          proposition?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      khube_coefficients: {
        Row: {
          coef_cg_eml: number
          coef_cg_essec: number
          coef_esh_escp: number
          coef_esh_essec: number
          coef_lva: number
          coef_lvb: number
          coef_maths_edhec: number
          coef_maths_em: number
          coef_maths1: number
          coef_maths2: number
          coef_synthese: number
          grille: string
          id: string
          libelle: string | null
          ordre: number
          updated_at: string
        }
        Insert: {
          coef_cg_eml?: number
          coef_cg_essec?: number
          coef_esh_escp?: number
          coef_esh_essec?: number
          coef_lva?: number
          coef_lvb?: number
          coef_maths_edhec?: number
          coef_maths_em?: number
          coef_maths1?: number
          coef_maths2?: number
          coef_synthese?: number
          grille: string
          id?: string
          libelle?: string | null
          ordre?: number
          updated_at?: string
        }
        Update: {
          coef_cg_eml?: number
          coef_cg_essec?: number
          coef_esh_escp?: number
          coef_esh_essec?: number
          coef_lva?: number
          coef_lvb?: number
          coef_maths_edhec?: number
          coef_maths_em?: number
          coef_maths1?: number
          coef_maths2?: number
          coef_synthese?: number
          grille?: string
          id?: string
          libelle?: string | null
          ordre?: number
          updated_at?: string
        }
        Relationships: []
      }
      landing_pages: {
        Row: {
          brochure_highlights: Json | null
          created_at: string
          custom_scripts: string | null
          default_utm_campaign: string | null
          default_utm_medium: string | null
          default_utm_source: string | null
          email_template_id: string | null
          form_program: string | null
          form_source: string | null
          form_subtitle: string | null
          form_title: string | null
          google_ads_conversion_label: string | null
          google_ads_id: string | null
          hero_cta_text: string | null
          hero_image: string | null
          hero_images: Json | null
          hero_subtitle: string | null
          hero_title: string | null
          id: string
          meta_description: string | null
          meta_pixel_id: string | null
          meta_title: string | null
          program_choices: Json | null
          scarcity_text: string | null
          sections: Json | null
          show_footer: boolean
          show_navbar: boolean
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          brochure_highlights?: Json | null
          created_at?: string
          custom_scripts?: string | null
          default_utm_campaign?: string | null
          default_utm_medium?: string | null
          default_utm_source?: string | null
          email_template_id?: string | null
          form_program?: string | null
          form_source?: string | null
          form_subtitle?: string | null
          form_title?: string | null
          google_ads_conversion_label?: string | null
          google_ads_id?: string | null
          hero_cta_text?: string | null
          hero_image?: string | null
          hero_images?: Json | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          meta_description?: string | null
          meta_pixel_id?: string | null
          meta_title?: string | null
          program_choices?: Json | null
          scarcity_text?: string | null
          sections?: Json | null
          show_footer?: boolean
          show_navbar?: boolean
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          brochure_highlights?: Json | null
          created_at?: string
          custom_scripts?: string | null
          default_utm_campaign?: string | null
          default_utm_medium?: string | null
          default_utm_source?: string | null
          email_template_id?: string | null
          form_program?: string | null
          form_source?: string | null
          form_subtitle?: string | null
          form_title?: string | null
          google_ads_conversion_label?: string | null
          google_ads_id?: string | null
          hero_cta_text?: string | null
          hero_image?: string | null
          hero_images?: Json | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          meta_description?: string | null
          meta_pixel_id?: string | null
          meta_title?: string | null
          program_choices?: Json | null
          scarcity_text?: string | null
          sections?: Json | null
          show_footer?: boolean
          show_navbar?: boolean
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "landing_pages_email_template_id_fkey"
            columns: ["email_template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      lp_conversions: {
        Row: {
          conversion_type: string
          created_at: string | null
          currency: string | null
          id: string
          landing_page_slug: string
          order_id: string | null
          program_name: string
          session_id: string
          utm_adset: string | null
          utm_campaign: string | null
          utm_source: string | null
          value: number | null
        }
        Insert: {
          conversion_type: string
          created_at?: string | null
          currency?: string | null
          id?: string
          landing_page_slug: string
          order_id?: string | null
          program_name: string
          session_id: string
          utm_adset?: string | null
          utm_campaign?: string | null
          utm_source?: string | null
          value?: number | null
        }
        Update: {
          conversion_type?: string
          created_at?: string | null
          currency?: string | null
          id?: string
          landing_page_slug?: string
          order_id?: string | null
          program_name?: string
          session_id?: string
          utm_adset?: string | null
          utm_campaign?: string | null
          utm_source?: string | null
          value?: number | null
        }
        Relationships: []
      }
      lp_events: {
        Row: {
          created_at: string | null
          event_label: string | null
          event_type: string
          event_value: number | null
          id: string
          landing_page_slug: string
          meta_event_fired: boolean | null
          session_id: string
        }
        Insert: {
          created_at?: string | null
          event_label?: string | null
          event_type: string
          event_value?: number | null
          id?: string
          landing_page_slug: string
          meta_event_fired?: boolean | null
          session_id: string
        }
        Update: {
          created_at?: string | null
          event_label?: string | null
          event_type?: string
          event_value?: number | null
          id?: string
          landing_page_slug?: string
          meta_event_fired?: boolean | null
          session_id?: string
        }
        Relationships: []
      }
      lp_sessions: {
        Row: {
          bounce: boolean | null
          created_at: string | null
          id: string
          ip_country: string | null
          landing_page_slug: string
          program_name: string
          referrer: string | null
          scroll_depth_pct: number | null
          session_id: string
          time_on_page_seconds: number | null
          updated_at: string | null
          user_agent: string | null
          utm_adset: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          bounce?: boolean | null
          created_at?: string | null
          id?: string
          ip_country?: string | null
          landing_page_slug: string
          program_name: string
          referrer?: string | null
          scroll_depth_pct?: number | null
          session_id: string
          time_on_page_seconds?: number | null
          updated_at?: string | null
          user_agent?: string | null
          utm_adset?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          bounce?: boolean | null
          created_at?: string | null
          id?: string
          ip_country?: string | null
          landing_page_slug?: string
          program_name?: string
          referrer?: string | null
          scroll_depth_pct?: number | null
          session_id?: string
          time_on_page_seconds?: number | null
          updated_at?: string | null
          user_agent?: string | null
          utm_adset?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      math_test_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          program: string
          pts_correct: number
          pts_incorrect: number
          pts_vide: number
          question_number: number
          reponse_correcte: string | null
          updated_at: string
          version: number
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          program: string
          pts_correct?: number
          pts_incorrect?: number
          pts_vide?: number
          question_number: number
          reponse_correcte?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          program?: string
          pts_correct?: number
          pts_incorrect?: number
          pts_vide?: number
          question_number?: number
          reponse_correcte?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      math_test_config_backup_20260717: {
        Row: {
          created_at: string | null
          id: string | null
          is_active: boolean | null
          program: string | null
          pts_correct: number | null
          pts_incorrect: number | null
          pts_vide: number | null
          question_number: number | null
          reponse_correcte: string | null
          updated_at: string | null
          version: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          program?: string | null
          pts_correct?: number | null
          pts_incorrect?: number | null
          pts_vide?: number | null
          question_number?: number | null
          reponse_correcte?: string | null
          updated_at?: string | null
          version?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          program?: string | null
          pts_correct?: number | null
          pts_incorrect?: number | null
          pts_vide?: number | null
          question_number?: number | null
          reponse_correcte?: string | null
          updated_at?: string | null
          version?: number | null
        }
        Relationships: []
      }
      math_test_inscriptions: {
        Row: {
          candidature_id: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          notes: string | null
          phone: string | null
          program: string
          score_max: number | null
          score_total: number | null
          session_id: string
          status: string
          test_effectue: boolean
          updated_at: string
        }
        Insert: {
          candidature_id?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          notes?: string | null
          phone?: string | null
          program: string
          score_max?: number | null
          score_total?: number | null
          session_id: string
          status?: string
          test_effectue?: boolean
          updated_at?: string
        }
        Update: {
          candidature_id?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          notes?: string | null
          phone?: string | null
          program?: string
          score_max?: number | null
          score_total?: number | null
          session_id?: string
          status?: string
          test_effectue?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "math_test_inscriptions_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "math_test_inscriptions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "math_test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      math_test_reponses: {
        Row: {
          bareme_version: number
          candidature_id: string
          created_at: string
          id: string
          question_number: number
          reponse: string | null
          updated_at: string
        }
        Insert: {
          bareme_version?: number
          candidature_id: string
          created_at?: string
          id?: string
          question_number: number
          reponse?: string | null
          updated_at?: string
        }
        Update: {
          bareme_version?: number
          candidature_id?: string
          created_at?: string
          id?: string
          question_number?: number
          reponse?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "math_test_reponses_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures"
            referencedColumns: ["id"]
          },
        ]
      }
      math_test_sessions: {
        Row: {
          created_at: string
          date_session: string
          duree_minutes: number
          id: string
          is_active: boolean
          lieu: string | null
          max_participants: number | null
          notes: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          date_session: string
          duree_minutes?: number
          id?: string
          is_active?: boolean
          lieu?: string | null
          max_participants?: number | null
          notes?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_session?: string
          duree_minutes?: number
          id?: string
          is_active?: boolean
          lieu?: string | null
          max_participants?: number | null
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pages: {
        Row: {
          content: string | null
          created_at: string
          id: string
          meta_description: string | null
          meta_title: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      parents: {
        Row: {
          civilite: string | null
          code_postal: string | null
          contact_id: string
          created_at: string | null
          email: string | null
          id: string
          linked_contact_id: string | null
          nom: string | null
          photo_url: string | null
          prenom: string | null
          relation: string | null
          telephone: string | null
          updated_at: string | null
          ville: string | null
        }
        Insert: {
          civilite?: string | null
          code_postal?: string | null
          contact_id: string
          created_at?: string | null
          email?: string | null
          id?: string
          linked_contact_id?: string | null
          nom?: string | null
          photo_url?: string | null
          prenom?: string | null
          relation?: string | null
          telephone?: string | null
          updated_at?: string | null
          ville?: string | null
        }
        Update: {
          civilite?: string | null
          code_postal?: string | null
          contact_id?: string
          created_at?: string | null
          email?: string | null
          id?: string
          linked_contact_id?: string | null
          nom?: string | null
          photo_url?: string | null
          prenom?: string | null
          relation?: string | null
          telephone?: string | null
          updated_at?: string | null
          ville?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parents_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parents_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parents_linked_contact_id_fkey"
            columns: ["linked_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parents_linked_contact_id_fkey"
            columns: ["linked_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
        ]
      }
      professor_filieres: {
        Row: {
          created_at: string | null
          id: string
          professor_id: string
          program: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          professor_id: string
          program: string
        }
        Update: {
          created_at?: string | null
          id?: string
          professor_id?: string
          program?: string
        }
        Relationships: [
          {
            foreignKeyName: "professor_filieres_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professors"
            referencedColumns: ["id"]
          },
        ]
      }
      professor_reviews: {
        Row: {
          candidature_id: string
          comment: string | null
          created_at: string | null
          id: string
          professor_id: string
          updated_at: string | null
          verdict: string
        }
        Insert: {
          candidature_id: string
          comment?: string | null
          created_at?: string | null
          id?: string
          professor_id: string
          updated_at?: string | null
          verdict: string
        }
        Update: {
          candidature_id?: string
          comment?: string | null
          created_at?: string | null
          id?: string
          professor_id?: string
          updated_at?: string | null
          verdict?: string
        }
        Relationships: [
          {
            foreignKeyName: "professor_reviews_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professor_reviews_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professors"
            referencedColumns: ["id"]
          },
        ]
      }
      professor_testimonials: {
        Row: {
          created_at: string
          featured: boolean | null
          id: string
          professor_id: string
          quote: string
          school_integrated: string | null
          sort_order: number | null
          status: string
          student_name: string
          student_photo_url: string | null
          student_role: string | null
          updated_at: string
          year: string | null
        }
        Insert: {
          created_at?: string
          featured?: boolean | null
          id?: string
          professor_id: string
          quote: string
          school_integrated?: string | null
          sort_order?: number | null
          status?: string
          student_name: string
          student_photo_url?: string | null
          student_role?: string | null
          updated_at?: string
          year?: string | null
        }
        Update: {
          created_at?: string
          featured?: boolean | null
          id?: string
          professor_id?: string
          quote?: string
          school_integrated?: string | null
          sort_order?: number | null
          status?: string
          student_name?: string
          student_photo_url?: string | null
          student_role?: string | null
          updated_at?: string
          year?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "professor_testimonials_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professors"
            referencedColumns: ["id"]
          },
        ]
      }
      professors: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          name: string
          photo_url: string | null
          program: string | null
          programs: string[] | null
          qualifications: string | null
          slug: string
          sort_order: number | null
          status: string
          subject: string | null
          title: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          name: string
          photo_url?: string | null
          program?: string | null
          programs?: string[] | null
          qualifications?: string | null
          slug: string
          sort_order?: number | null
          status?: string
          subject?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          name?: string
          photo_url?: string | null
          program?: string | null
          programs?: string[] | null
          qualifications?: string | null
          slug?: string
          sort_order?: number | null
          status?: string
          subject?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          discount_amount_cents: number | null
          discount_percent: number | null
          id: string
          partner_name: string | null
          stage_slug: string | null
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          discount_amount_cents?: number | null
          discount_percent?: number | null
          id?: string
          partner_name?: string | null
          stage_slug?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          discount_amount_cents?: number | null
          discount_percent?: number | null
          id?: string
          partner_name?: string | null
          stage_slug?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      stage_enrollments: {
        Row: {
          amount_paid_cents: number | null
          balance_amount_cents: number | null
          balance_due_date: string | null
          balance_invoice_id: string | null
          balance_invoice_url: string | null
          balance_last_attempt_at: string | null
          balance_last_error: string | null
          balance_paid_at: string | null
          balance_payment_intent_id: string | null
          balance_status: string
          contact_id: string
          created_at: string
          deposit_amount_cents: number | null
          id: string
          invoice_number: string | null
          invoice_url: string | null
          paid_at: string | null
          payment_plan: string
          payment_status: string
          pricing_type: string | null
          promo_code: string | null
          promo_discount_cents: number | null
          stage_id: string
          status: string
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_payment_method_id: string | null
          stripe_session_id: string | null
          total_amount_cents: number | null
          updated_at: string
        }
        Insert: {
          amount_paid_cents?: number | null
          balance_amount_cents?: number | null
          balance_due_date?: string | null
          balance_invoice_id?: string | null
          balance_invoice_url?: string | null
          balance_last_attempt_at?: string | null
          balance_last_error?: string | null
          balance_paid_at?: string | null
          balance_payment_intent_id?: string | null
          balance_status?: string
          contact_id: string
          created_at?: string
          deposit_amount_cents?: number | null
          id?: string
          invoice_number?: string | null
          invoice_url?: string | null
          paid_at?: string | null
          payment_plan?: string
          payment_status?: string
          pricing_type?: string | null
          promo_code?: string | null
          promo_discount_cents?: number | null
          stage_id: string
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          stripe_session_id?: string | null
          total_amount_cents?: number | null
          updated_at?: string
        }
        Update: {
          amount_paid_cents?: number | null
          balance_amount_cents?: number | null
          balance_due_date?: string | null
          balance_invoice_id?: string | null
          balance_invoice_url?: string | null
          balance_last_attempt_at?: string | null
          balance_last_error?: string | null
          balance_paid_at?: string | null
          balance_payment_intent_id?: string | null
          balance_status?: string
          contact_id?: string
          created_at?: string
          deposit_amount_cents?: number | null
          id?: string
          invoice_number?: string | null
          invoice_url?: string | null
          paid_at?: string | null
          payment_plan?: string
          payment_status?: string
          pricing_type?: string | null
          promo_code?: string | null
          promo_discount_cents?: number | null
          stage_id?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_payment_method_id?: string | null
          stripe_session_id?: string | null
          total_amount_cents?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stage_enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stage_enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_prepa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stage_enrollments_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      stage_professors: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          name: string
          photo_url: string | null
          sort_order: number | null
          stage_id: string
          updated_at: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          name: string
          photo_url?: string | null
          sort_order?: number | null
          stage_id: string
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          name?: string
          photo_url?: string | null
          sort_order?: number | null
          stage_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stage_professors_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      stages: {
        Row: {
          address: string | null
          benefits: Json | null
          calendly_url: string | null
          created_at: string
          dates_text: string | null
          description: string | null
          duration: string | null
          duration_hours: number | null
          end_date: string | null
          features: Json | null
          form_url: string | null
          id: string
          image_url: string | null
          is_remote: boolean | null
          location: string | null
          max_students: number | null
          payment_link: string | null
          price_cents: number | null
          price_cents_member: number | null
          price_display: string | null
          price_on_request: boolean | null
          slug: string
          start_date: string | null
          status: string
          stripe_price_id: string | null
          stripe_price_id_member: string | null
          stripe_product_id: string | null
          subtitle: string | null
          target_audience: string | null
          title: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          benefits?: Json | null
          calendly_url?: string | null
          created_at?: string
          dates_text?: string | null
          description?: string | null
          duration?: string | null
          duration_hours?: number | null
          end_date?: string | null
          features?: Json | null
          form_url?: string | null
          id?: string
          image_url?: string | null
          is_remote?: boolean | null
          location?: string | null
          max_students?: number | null
          payment_link?: string | null
          price_cents?: number | null
          price_cents_member?: number | null
          price_display?: string | null
          price_on_request?: boolean | null
          slug: string
          start_date?: string | null
          status?: string
          stripe_price_id?: string | null
          stripe_price_id_member?: string | null
          stripe_product_id?: string | null
          subtitle?: string | null
          target_audience?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          benefits?: Json | null
          calendly_url?: string | null
          created_at?: string
          dates_text?: string | null
          description?: string | null
          duration?: string | null
          duration_hours?: number | null
          end_date?: string | null
          features?: Json | null
          form_url?: string | null
          id?: string
          image_url?: string | null
          is_remote?: boolean | null
          location?: string | null
          max_students?: number | null
          payment_link?: string | null
          price_cents?: number | null
          price_cents_member?: number | null
          price_display?: string | null
          price_on_request?: boolean | null
          slug?: string
          start_date?: string | null
          status?: string
          stripe_price_id?: string | null
          stripe_price_id_member?: string | null
          stripe_product_id?: string | null
          subtitle?: string | null
          target_audience?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      student_result_grades: {
        Row: {
          created_at: string
          id: string
          is_progression: boolean
          sort_order: number | null
          student_result_id: string
          subject: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_progression?: boolean
          sort_order?: number | null
          student_result_id: string
          subject: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_progression?: boolean
          sort_order?: number | null
          student_result_id?: string
          subject?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_result_grades_student_result_id_fkey"
            columns: ["student_result_id"]
            isOneToOne: false
            referencedRelation: "student_results"
            referencedColumns: ["id"]
          },
        ]
      }
      student_results: {
        Row: {
          after_description: string | null
          before_description: string | null
          created_at: string
          detail: string | null
          featured: boolean | null
          id: string
          photo_url: string | null
          school_integrated: string
          sort_order: number | null
          status: string
          student_name: string
          student_type: string
          updated_at: string
          year: string
        }
        Insert: {
          after_description?: string | null
          before_description?: string | null
          created_at?: string
          detail?: string | null
          featured?: boolean | null
          id?: string
          photo_url?: string | null
          school_integrated: string
          sort_order?: number | null
          status?: string
          student_name: string
          student_type: string
          updated_at?: string
          year: string
        }
        Update: {
          after_description?: string | null
          before_description?: string | null
          created_at?: string
          detail?: string | null
          featured?: boolean | null
          id?: string
          photo_url?: string | null
          school_integrated?: string
          sort_order?: number | null
          status?: string
          student_name?: string
          student_type?: string
          updated_at?: string
          year?: string
        }
        Relationships: []
      }
      summer_camp_registrations: {
        Row: {
          classe: string
          comments: string | null
          created_at: string
          email: string
          filiere_prepa: string
          first_name: string
          formule: string
          id: string
          last_name: string
          phone: string
          updated_at: string
          utm_adset: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          classe: string
          comments?: string | null
          created_at?: string
          email: string
          filiere_prepa: string
          first_name: string
          formule: string
          id?: string
          last_name: string
          phone: string
          updated_at?: string
          utm_adset?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          classe?: string
          comments?: string | null
          created_at?: string
          email?: string
          filiere_prepa?: string
          first_name?: string
          formule?: string
          id?: string
          last_name?: string
          phone?: string
          updated_at?: string
          utm_adset?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      talent_activity_logs: {
        Row: {
          action_type: string
          created_at: string
          description: string | null
          id: string
          metadata: Json
          occurred_at: string
          talent_id: string
        }
        Insert: {
          action_type: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json
          occurred_at?: string
          talent_id: string
        }
        Update: {
          action_type?: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json
          occurred_at?: string
          talent_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "talent_activity_logs_talent_id_fkey"
            columns: ["talent_id"]
            isOneToOne: false
            referencedRelation: "crm_talents"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          author_first_name: string
          author_last_name: string
          category: string
          created_at: string | null
          featured: boolean | null
          id: string
          photo_url: string | null
          professor_id: string | null
          program: string | null
          quote: string
          role: string | null
          school_integrated: string | null
          sort_order: number | null
          status: string | null
          updated_at: string | null
          year: string | null
        }
        Insert: {
          author_first_name: string
          author_last_name: string
          category?: string
          created_at?: string | null
          featured?: boolean | null
          id?: string
          photo_url?: string | null
          professor_id?: string | null
          program?: string | null
          quote: string
          role?: string | null
          school_integrated?: string | null
          sort_order?: number | null
          status?: string | null
          updated_at?: string | null
          year?: string | null
        }
        Update: {
          author_first_name?: string
          author_last_name?: string
          category?: string
          created_at?: string | null
          featured?: boolean | null
          id?: string
          photo_url?: string | null
          professor_id?: string | null
          program?: string | null
          quote?: string
          role?: string | null
          school_integrated?: string | null
          sort_order?: number | null
          status?: string | null
          updated_at?: string | null
          year?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professors"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_ui_preferences: {
        Row: {
          created_at: string
          id: string
          preferences: Json
          scope: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          preferences?: Json
          scope: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          preferences?: Json
          scope?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          sort_order: number | null
          start_time: number | null
          status: string
          title: string
          updated_at: string
          youtube_id: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number | null
          start_time?: number | null
          status?: string
          title: string
          updated_at?: string
          youtube_id: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number | null
          start_time?: number | null
          status?: string
          title?: string
          updated_at?: string
          youtube_id?: string
        }
        Relationships: []
      }
      webhook_events_processed: {
        Row: {
          event_id: string
          event_type: string | null
          id: string
          processed_at: string
          provider: string
        }
        Insert: {
          event_id: string
          event_type?: string | null
          id?: string
          processed_at?: string
          provider: string
        }
        Update: {
          event_id?: string
          event_type?: string | null
          id?: string
          processed_at?: string
          provider?: string
        }
        Relationships: []
      }
      webhook_events_received: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string | null
          id: string
          last_retry_at: string | null
          processed_record_id: string | null
          provider: string
          received_at: string
          request_body: Json | null
          request_headers: Json | null
          retry_count: number
          status: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type?: string | null
          id?: string
          last_retry_at?: string | null
          processed_record_id?: string | null
          provider: string
          received_at?: string
          request_body?: Json | null
          request_headers?: Json | null
          retry_count?: number
          status?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string | null
          id?: string
          last_retry_at?: string | null
          processed_record_id?: string | null
          provider?: string
          received_at?: string
          request_body?: Json | null
          request_headers?: Json | null
          retry_count?: number
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      contacts_prepa: {
        Row: {
          artiste_ou_sportif: string | null
          assigned_to: string | null
          backfill_executed_at: string | null
          candidature_reminder_sent_at: string | null
          candidature_reminder_type: string | null
          civilite: string | null
          classe: string | null
          classe_annee: number | null
          code_postal: string | null
          company: string | null
          created_at: string | null
          date_naissance: string | null
          discipline_artistique: string | null
          email: string | null
          fbclid: string | null
          first_interaction_at: string | null
          first_name: string | null
          id: string | null
          is_priority: boolean | null
          last_name: string | null
          lv1: string | null
          lv2: string | null
          lycee_origine: string | null
          meta_ad_id: string | null
          meta_ad_name: string | null
          meta_adset_id: string | null
          meta_adset_name: string | null
          meta_campaign_id: string | null
          meta_campaign_name: string | null
          meta_form_id: string | null
          meta_lead_id: string | null
          meta_placement: string | null
          nature_lead: string | null
          notes: string | null
          original_created_at: string | null
          phone: string | null
          priority_dismissed_at: string | null
          profil: string | null
          programs_interested: string[] | null
          source: string | null
          specialites: string[] | null
          status: string | null
          tags: string[] | null
          unsubscribed: boolean | null
          unsubscribed_at: string | null
          updated_at: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          ville: string | null
        }
        Insert: {
          artiste_ou_sportif?: string | null
          assigned_to?: string | null
          backfill_executed_at?: string | null
          candidature_reminder_sent_at?: string | null
          candidature_reminder_type?: string | null
          civilite?: string | null
          classe?: string | null
          classe_annee?: number | null
          code_postal?: string | null
          company?: string | null
          created_at?: string | null
          date_naissance?: string | null
          discipline_artistique?: string | null
          email?: string | null
          fbclid?: string | null
          first_interaction_at?: string | null
          first_name?: string | null
          id?: string | null
          is_priority?: boolean | null
          last_name?: string | null
          lv1?: string | null
          lv2?: string | null
          lycee_origine?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          nature_lead?: string | null
          notes?: string | null
          original_created_at?: string | null
          phone?: string | null
          priority_dismissed_at?: string | null
          profil?: string | null
          programs_interested?: string[] | null
          source?: string | null
          specialites?: string[] | null
          status?: string | null
          tags?: string[] | null
          unsubscribed?: boolean | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          ville?: string | null
        }
        Update: {
          artiste_ou_sportif?: string | null
          assigned_to?: string | null
          backfill_executed_at?: string | null
          candidature_reminder_sent_at?: string | null
          candidature_reminder_type?: string | null
          civilite?: string | null
          classe?: string | null
          classe_annee?: number | null
          code_postal?: string | null
          company?: string | null
          created_at?: string | null
          date_naissance?: string | null
          discipline_artistique?: string | null
          email?: string | null
          fbclid?: string | null
          first_interaction_at?: string | null
          first_name?: string | null
          id?: string | null
          is_priority?: boolean | null
          last_name?: string | null
          lv1?: string | null
          lv2?: string | null
          lycee_origine?: string | null
          meta_ad_id?: string | null
          meta_ad_name?: string | null
          meta_adset_id?: string | null
          meta_adset_name?: string | null
          meta_campaign_id?: string | null
          meta_campaign_name?: string | null
          meta_form_id?: string | null
          meta_lead_id?: string | null
          meta_placement?: string | null
          nature_lead?: string | null
          notes?: string | null
          original_created_at?: string | null
          phone?: string | null
          priority_dismissed_at?: string | null
          profil?: string | null
          programs_interested?: string[] | null
          source?: string | null
          specialites?: string[] | null
          status?: string | null
          tags?: string[] | null
          unsubscribed?: boolean | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          ville?: string | null
        }
        Relationships: []
      }
      lp_stats_by_campaign: {
        Row: {
          conversion_rate_pct: number | null
          landing_page_slug: string | null
          total_leads: number | null
          total_revenue: number | null
          total_views: number | null
          utm_adset: string | null
          utm_campaign: string | null
          utm_source: string | null
        }
        Relationships: []
      }
      lp_stats_by_page: {
        Row: {
          avg_scroll_depth_pct: number | null
          avg_time_seconds: number | null
          bounce_count: number | null
          bounce_rate_pct: number | null
          conversion_rate_pct: number | null
          landing_page_slug: string | null
          program_name: string | null
          total_leads: number | null
          total_views: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      backfill_talents_dry_run: { Args: never; Returns: Json }
      backfill_talents_real: { Args: never; Returns: Json }
      blog_view_rankings: {
        Args: { days?: number; max_rows?: number }
        Returns: {
          slug: string
          title: string
          views: number
        }[]
      }
      bump_talent_last_activity_for_contact: {
        Args: { p_activity_at: string; p_contact_id: string }
        Returns: undefined
      }
      compute_campaign_segment: {
        Args: {
          p_exclude_recent_days?: number
          p_filters?: Json
          p_manual_recipient_ids?: string[]
        }
        Returns: Json
      }
      compute_niveau_actuel: {
        Args: { p_date_entree: string; p_niveau: string }
        Returns: string
      }
      enqueue_campaign_recipients: {
        Args: { p_campaign_id: string }
        Returns: Json
      }
      finalize_campaign_if_done: {
        Args: { p_campaign_id: string }
        Returns: boolean
      }
      get_campaign_recipients: {
        Args: {
          p_exclude_recent_days?: number
          p_filters?: Json
          p_limit?: number
          p_manual_recipient_ids?: string[]
          p_offset?: number
        }
        Returns: {
          artiste_ou_sportif: string
          classe: string
          contact_id: string
          discipline_artistique: string
          discipline_talent: string
          email: string
          first_name: string
          last_name: string
          nature_lead: string
          niveau_etudes_talent: string
        }[]
      }
      get_campaign_segment_sample: {
        Args: {
          p_exclude_recent_days?: number
          p_filters?: Json
          p_limit?: number
        }
        Returns: Json
      }
      get_my_professor_id: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_professor: { Args: never; Returns: boolean }
      jpo_candidature_conversion: { Args: never; Returns: Json }
      jpo_conversion_by_date: {
        Args: never
        Returns: {
          cand_high: number
          cand_reliable: number
          event_date: string
          finalisee_high: number
          finalisee_reliable: number
          inscrits: number
          presents: number
        }[]
      }
      normalize_talent_source: { Args: { p_source: string }; Returns: string }
      update_session_time: {
        Args: {
          p_bounce?: boolean
          p_scroll_pct?: number
          p_seconds: number
          p_session_id: string
        }
        Returns: undefined
      }
      validate_promo_code: {
        Args: { p_code: string; p_stage_slug?: string }
        Returns: {
          code: string
          discount_amount_cents: number
          discount_percent: number
          partner_name: string
          stage_slug: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "professor"
        | "marketing_member"
        | "marketing_admin"
      candidature_status:
        | "en_cours"
        | "complete"
        | "en_review"
        | "entretien_planifie"
        | "entretien_passe"
        | "accepte"
        | "refuse"
        | "liste_attente"
        | "inscrit"
        | "abandonne"
        | "acompte_verse"
        | "inscription_finalisee"
        | "proposition_acceptee"
        | "proposition_acceptation"
        | "entretien_fixe"
        | "test_maths_fixe"
        | "contacte"
        | "admissible"
        | "en_attente"
        | "attend_resultats_admission"
        | "attend_post_ps"
        | "recontacte_apres_ps"
        | "a_ete_recontacte"
        | "attend_resultats_parcoursup"
        | "delai_depasse"
        | "attend_resultats_bac"
        | "proposition_declinee"
        | "desinscription"
      contact_status:
        | "nouveau"
        | "a_contacter"
        | "contacte"
        | "froid"
        | "tiede"
        | "a_relancer"
        | "prevoir_cours"
        | "assister_cours"
        | "reunion_info"
        | "candidature"
        | "candidature_partielle"
        | "inscription"
        | "liste_attente"
        | "refus"
        | "poubelle"
      hr_status:
        | "nouveau"
        | "en_review"
        | "entretien_planifie"
        | "entretien_passe"
        | "accepte"
        | "refuse"
        | "archive"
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
      app_role: [
        "admin",
        "moderator",
        "user",
        "professor",
        "marketing_member",
        "marketing_admin",
      ],
      candidature_status: [
        "en_cours",
        "complete",
        "en_review",
        "entretien_planifie",
        "entretien_passe",
        "accepte",
        "refuse",
        "liste_attente",
        "inscrit",
        "abandonne",
        "acompte_verse",
        "inscription_finalisee",
        "proposition_acceptee",
        "proposition_acceptation",
        "entretien_fixe",
        "test_maths_fixe",
        "contacte",
        "admissible",
        "en_attente",
        "attend_resultats_admission",
        "attend_post_ps",
        "recontacte_apres_ps",
        "a_ete_recontacte",
        "attend_resultats_parcoursup",
        "delai_depasse",
        "attend_resultats_bac",
        "proposition_declinee",
        "desinscription",
      ],
      contact_status: [
        "nouveau",
        "a_contacter",
        "contacte",
        "froid",
        "tiede",
        "a_relancer",
        "prevoir_cours",
        "assister_cours",
        "reunion_info",
        "candidature",
        "candidature_partielle",
        "inscription",
        "liste_attente",
        "refus",
        "poubelle",
      ],
      hr_status: [
        "nouveau",
        "en_review",
        "entretien_planifie",
        "entretien_passe",
        "accepte",
        "refuse",
        "archive",
      ],
    },
  },
} as const
