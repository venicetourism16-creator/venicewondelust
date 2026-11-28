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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          admin_notes: string | null
          booking_code: string
          created_at: string
          customer_name: string
          customer_phone: string
          customer_whatsapp: string
          deposit_amount: number
          guests_count: number
          hotel_id: string | null
          id: string
          item_type: string
          nights_count: number
          payment_method: string
          program_id: string | null
          receipt_image_url: string
          remaining_amount: number
          status: string
          total_amount: number
          transaction_ref: string
          travel_date: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          booking_code: string
          created_at?: string
          customer_name: string
          customer_phone: string
          customer_whatsapp: string
          deposit_amount: number
          guests_count?: number
          hotel_id?: string | null
          id?: string
          item_type: string
          nights_count?: number
          payment_method: string
          program_id?: string | null
          receipt_image_url: string
          remaining_amount: number
          status?: string
          total_amount: number
          transaction_ref: string
          travel_date: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          booking_code?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string
          customer_whatsapp?: string
          deposit_amount?: number
          guests_count?: number
          hotel_id?: string | null
          id?: string
          item_type?: string
          nights_count?: number
          payment_method?: string
          program_id?: string | null
          receipt_image_url?: string
          remaining_amount?: number
          status?: string
          total_amount?: number
          transaction_ref?: string
          travel_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_hotel_id_fkey"
            columns: ["hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          created_at: string
          governorate_id: string
          id: string
          is_active: boolean
          name_ar: string
          slug: string
        }
        Insert: {
          created_at?: string
          governorate_id: string
          id?: string
          is_active?: boolean
          name_ar: string
          slug: string
        }
        Update: {
          created_at?: string
          governorate_id?: string
          id?: string
          is_active?: boolean
          name_ar?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "cities_governorate_id_fkey"
            columns: ["governorate_id"]
            isOneToOne: false
            referencedRelation: "governorates"
            referencedColumns: ["id"]
          },
        ]
      }
      governorates: {
        Row: {
          cover_image_url: string | null
          created_at: string
          description_ar: string | null
          display_order: number
          id: string
          is_active: boolean
          name_ar: string
          slug: string
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          description_ar?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name_ar: string
          slug: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          description_ar?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name_ar?: string
          slug?: string
        }
        Relationships: []
      }
      hotels: {
        Row: {
          amenities: string[] | null
          city_id: string | null
          cover_image_url: string
          created_at: string
          deposit_percentage: number
          description_ar: string
          gallery_urls: string[] | null
          governorate_id: string
          id: string
          is_active: boolean
          is_offer: boolean
          name_ar: string
          offer_price_per_night: number | null
          price_per_night: number
          slug: string
          stars: number
          updated_at: string
        }
        Insert: {
          amenities?: string[] | null
          city_id?: string | null
          cover_image_url: string
          created_at?: string
          deposit_percentage?: number
          description_ar: string
          gallery_urls?: string[] | null
          governorate_id: string
          id?: string
          is_active?: boolean
          is_offer?: boolean
          name_ar: string
          offer_price_per_night?: number | null
          price_per_night: number
          slug: string
          stars: number
          updated_at?: string
        }
        Update: {
          amenities?: string[] | null
          city_id?: string | null
          cover_image_url?: string
          created_at?: string
          deposit_percentage?: number
          description_ar?: string
          gallery_urls?: string[] | null
          governorate_id?: string
          id?: string
          is_active?: boolean
          is_offer?: boolean
          name_ar?: string
          offer_price_per_night?: number | null
          price_per_night?: number
          slug?: string
          stars?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hotels_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hotels_governorate_id_fkey"
            columns: ["governorate_id"]
            isOneToOne: false
            referencedRelation: "governorates"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_settings: {
        Row: {
          account_holder_name: string
          deposit_instructions_ar: string
          id: number
          instapay_ipa: string
          instapay_phone: string
          updated_at: string
          vodafone_cash_number: string
        }
        Insert: {
          account_holder_name?: string
          deposit_instructions_ar?: string
          id?: number
          instapay_ipa?: string
          instapay_phone?: string
          updated_at?: string
          vodafone_cash_number?: string
        }
        Update: {
          account_holder_name?: string
          deposit_instructions_ar?: string
          id?: number
          instapay_ipa?: string
          instapay_phone?: string
          updated_at?: string
          vodafone_cash_number?: string
        }
        Relationships: []
      }
      programs: {
        Row: {
          city_id: string | null
          cover_image_url: string
          created_at: string
          deposit_amount: number
          duration_days: number
          duration_nights: number
          excludes: string[] | null
          gallery_urls: string[] | null
          governorate_id: string
          id: string
          includes: string[] | null
          is_active: boolean
          is_offer: boolean
          itinerary: Json
          offer_price: number | null
          original_price: number
          slug: string
          summary_ar: string
          title_ar: string
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          city_id?: string | null
          cover_image_url: string
          created_at?: string
          deposit_amount: number
          duration_days?: number
          duration_nights?: number
          excludes?: string[] | null
          gallery_urls?: string[] | null
          governorate_id: string
          id?: string
          includes?: string[] | null
          is_active?: boolean
          is_offer?: boolean
          itinerary?: Json
          offer_price?: number | null
          original_price: number
          slug: string
          summary_ar: string
          title_ar: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          city_id?: string | null
          cover_image_url?: string
          created_at?: string
          deposit_amount?: number
          duration_days?: number
          duration_nights?: number
          excludes?: string[] | null
          gallery_urls?: string[] | null
          governorate_id?: string
          id?: string
          includes?: string[] | null
          is_active?: boolean
          is_offer?: boolean
          itinerary?: Json
          offer_price?: number | null
          original_price?: number
          slug?: string
          summary_ar?: string
          title_ar?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "programs_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programs_governorate_id_fkey"
            columns: ["governorate_id"]
            isOneToOne: false
            referencedRelation: "governorates"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
