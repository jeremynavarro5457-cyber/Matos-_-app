// Généré depuis le schéma réel du projet Supabase (outil generate_typescript_types).
// À régénérer après chaque migration. Ne pas modifier à la main.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          couleur: string
          created_at: string
          description: string | null
          id: string
          nom: string
          updated_at: string
        }
        Insert: {
          couleur?: string
          created_at?: string
          description?: string | null
          id?: string
          nom: string
          updated_at?: string
        }
        Update: {
          couleur?: string
          created_at?: string
          description?: string | null
          id?: string
          nom?: string
          updated_at?: string
        }
        Relationships: []
      }
      equipements: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          etat: string
          id: string
          nom: string
          photo_url: string | null
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          etat?: string
          id?: string
          nom: string
          photo_url?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          etat?: string
          id?: string
          nom?: string
          photo_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipements_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          auteur_id: string
          contenu: string
          created_at: string
          equipement_id: string
          id: string
          updated_at: string
        }
        Insert: {
          auteur_id: string
          contenu: string
          created_at?: string
          equipement_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          auteur_id?: string
          contenu?: string
          created_at?: string
          equipement_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_auteur_id_fkey"
            columns: ["auteur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
        ]
      }
      prets: {
        Row: {
          created_at: string
          date_retour_prevue: string
          date_retour_reelle: string | null
          date_sortie: string
          emprunteur_id: string
          equipement_id: string
          id: string
          statut: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date_retour_prevue: string
          date_retour_reelle?: string | null
          date_sortie: string
          emprunteur_id: string
          equipement_id: string
          id?: string
          statut?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_retour_prevue?: string
          date_retour_reelle?: string | null
          date_sortie?: string
          emprunteur_id?: string
          equipement_id?: string
          id?: string
          statut?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prets_emprunteur_id_fkey"
            columns: ["emprunteur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prets_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          id: string
          nom: string | null
          prenom: string | null
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id: string
          nom?: string | null
          prenom?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nom?: string | null
          prenom?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_role: { Args: never; Returns: string }
      get_disponibilites: {
        Args: never
        Returns: {
          equipement_id: string
          jusqu_au: string
          prete: boolean
        }[]
      }
      get_periodes_occupees: {
        Args: { p_equipement_id: string }
        Returns: {
          date_retour_prevue: string
          date_sortie: string
        }[]
      }
      rendre_pret: { Args: { p_pret_id: string }; Returns: string }
      get_prets_en_retard: {
        Args: never
        Returns: {
          date_retour_prevue: string
          emprunteur_id: string
          emprunteur_nom: string
          emprunteur_prenom: string
          equipement_id: string
          equipement_nom: string
          jours_retard: number
          pret_id: string
        }[]
      }
      get_stats: {
        Args: never
        Returns: {
          demandes_en_attente: number
          disponibles: number
          en_reparation: number
          en_retard: number
          pretes: number
          total: number
        }[]
      }
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database["public"]

export type Tables<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Update"]
