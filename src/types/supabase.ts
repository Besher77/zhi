/** Regenerate when schema changes: `supabase gen types typescript` */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: "admin" | "user";
          is_blocked: boolean;
          orders_count: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: "admin" | "user";
          is_blocked?: boolean;
          orders_count?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          role?: "admin" | "user";
          is_blocked?: boolean;
          orders_count?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: number;
          slug: string;
          name_en: string;
          name_ar: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          slug: string;
          name_en: string;
          name_ar: string;
          sort_order?: number;
          is_active?: boolean;
        };
        Update: {
          slug?: string;
          name_en?: string;
          name_ar?: string;
          sort_order?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      coupons: {
        Row: {
          code: string;
          discount: string;
          discount_type: "percent" | "fixed";
          desc_en: string;
          desc_ar: string;
          is_active: boolean;
          max_uses: number | null;
          uses_count: number;
          max_uses_per_user: number | null;
          valid_from: string | null;
          valid_until: string | null;
          created_at: string;
          audience: "all" | "user";
          allowed_user_id: string | null;
          min_subtotal: string | null;
          max_discount_amount: string | null;
        };
        Insert: {
          code: string;
          discount: string | number;
          discount_type: "percent" | "fixed";
          desc_en?: string;
          desc_ar?: string;
          is_active?: boolean;
          max_uses?: number | null;
          uses_count?: number;
          max_uses_per_user?: number | null;
          valid_from?: string | null;
          valid_until?: string | null;
          created_at?: string;
          audience?: "all" | "user";
          allowed_user_id?: string | null;
          min_subtotal?: string | number | null;
          max_discount_amount?: string | number | null;
        };
        Update: {
          discount?: string | number;
          discount_type?: "percent" | "fixed";
          desc_en?: string;
          desc_ar?: string;
          is_active?: boolean;
          max_uses?: number | null;
          uses_count?: number;
          max_uses_per_user?: number | null;
          valid_from?: string | null;
          valid_until?: string | null;
          audience?: "all" | "user";
          allowed_user_id?: string | null;
          min_subtotal?: string | number | null;
          max_discount_amount?: string | number | null;
        };
        Relationships: [];
      };
      branches: {
        Row: {
          id: string;
          name_en: string;
          name_ar: string;
          city_en: string;
          city_ar: string;
          address_en: string;
          address_ar: string;
          phone: string;
          hours: string;
          hours_branch?: string;
          hours_orders?: string;
          lat: number;
          lng: number;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id: string;
          name_en: string;
          name_ar: string;
          city_en: string;
          city_ar: string;
          address_en: string;
          address_ar: string;
          phone: string;
          hours: string;
          hours_branch?: string;
          hours_orders?: string;
          lat: number;
          lng: number;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          name_en?: string;
          name_ar?: string;
          city_en?: string;
          city_ar?: string;
          address_en?: string;
          address_ar?: string;
          phone?: string;
          hours?: string;
          hours_branch?: string;
          hours_orders?: string;
          lat?: number;
          lng?: number;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      hero_banners: {
        Row: {
          id: string;
          sort_order: number;
          is_active: boolean;
          media_type: string;
          media_url: string;
          title_en: string;
          title_ar: string;
          description_en: string;
          description_ar: string;
          link_url: string;
          cta_label_en: string;
          cta_label_ar: string;
          video_loop: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sort_order?: number;
          is_active?: boolean;
          media_type: string;
          media_url: string;
          title_en: string;
          title_ar: string;
          description_en?: string;
          description_ar?: string;
          link_url?: string;
          cta_label_en?: string;
          cta_label_ar?: string;
          video_loop?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          sort_order?: number;
          is_active?: boolean;
          media_type?: string;
          media_url?: string;
          title_en?: string;
          title_ar?: string;
          description_en?: string;
          description_ar?: string;
          link_url?: string;
          cta_label_en?: string;
          cta_label_ar?: string;
          video_loop?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      delivery_options: {
        Row: {
          id: string;
          label_en: string;
          label_ar: string;
          fee_sar: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          label_en: string;
          label_ar: string;
          fee_sar: string | number;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          label_en?: string;
          label_ar?: string;
          fee_sar?: string | number;
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          customer_name: string;
          customer_email: string;
          total: string;
          status: string;
          payment_method: string;
          moyasar_payment_id: string | null;
          payment_status: string;
          branch_id: string | null;
          coupon_code: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          customer_name: string;
          customer_email: string;
          total: string | number;
          status?: string;
          payment_method?: string;
          moyasar_payment_id?: string | null;
          payment_status?: string;
          branch_id?: string | null;
          coupon_code?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          order_number?: string;
          user_id?: string | null;
          customer_name?: string;
          customer_email?: string;
          total?: string | number;
          status?: string;
          payment_method?: string;
          moyasar_payment_id?: string | null;
          payment_status?: string;
          branch_id?: string | null;
          coupon_code?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["id"];
            isOneToOne: false;
            referencedRelation: "order_items";
            referencedColumns: ["order_id"];
          },
          {
            foreignKeyName: "orders_branch_id_fkey";
            columns: ["branch_id"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: number | null;
          product_name: string;
          qty: number;
          unit_price: string;
          line_total: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: number | null;
          product_name: string;
          qty: number;
          unit_price: string | number;
        };
        Update: {
          product_id?: number | null;
          product_name?: string;
          qty?: number;
          unit_price?: string | number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      order_ratings: {
        Row: {
          id: string;
          order_id: string;
          user_id: string;
          overall_stars: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          user_id: string;
          overall_stars: number;
          comment?: string | null;
          created_at?: string;
        };
        Update: {
          comment?: string | null;
          overall_stars?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_ratings_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: true;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      branch_products: {
        Row: {
          branch_id: string;
          product_id: number;
          is_available: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          branch_id: string;
          product_id: number;
          is_available?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          is_available?: boolean;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "branch_products_branch_id_fkey";
            columns: ["branch_id"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["id"];
          },
        ];
      };
      order_rating_items: {
        Row: {
          order_rating_id: string;
          order_item_id: string;
          product_id: number | null;
          stars: number;
        };
        Insert: {
          order_rating_id: string;
          order_item_id: string;
          product_id?: number | null;
          stars: number;
        };
        Update: {
          stars?: number;
          product_id?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_rating_items_order_item_id_fkey";
            columns: ["order_item_id"];
            isOneToOne: false;
            referencedRelation: "order_items";
            referencedColumns: ["id"];
          },
        ];
      };
      cart_items: {
        Row: {
          user_id: string;
          product_id: number;
          quantity: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          product_id: number;
          quantity: number;
          updated_at?: string;
        };
        Update: {
          quantity?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      saved_addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string | null;
          city: string;
          district: string;
          street: string;
          building: string;
          notes: string;
          lat: number | null;
          lng: number | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label?: string | null;
          city: string;
          district?: string;
          street: string;
          building?: string;
          notes?: string;
          lat?: number | null;
          lng?: number | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          label?: string | null;
          city?: string;
          district?: string;
          street?: string;
          building?: string;
          notes?: string;
          lat?: number | null;
          lng?: number | null;
          is_default?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      saved_payment_methods: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          method_type: string;
          last_four: string | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label: string;
          method_type: string;
          last_four?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          label?: string;
          method_type?: string;
          last_four?: string | null;
          is_default?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: number;
          name_en: string;
          name_ar: string;
          desc_en: string;
          desc_ar: string;
          price: string;
          image_url: string;
          images: Json;
          discount_percent: string | null;
          category_id: number;
          origin: string | null;
          weight: string | null;
          roast: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          name_en: string;
          name_ar: string;
          desc_en?: string;
          desc_ar?: string;
          price: string | number;
          image_url: string;
          images?: Json;
          discount_percent?: string | number | null;
          category_id: number;
          origin?: string | null;
          weight?: string | null;
          roast?: string | null;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          name_en?: string;
          name_ar?: string;
          desc_en?: string;
          desc_ar?: string;
          price?: string | number;
          image_url?: string;
          images?: Json;
          discount_percent?: string | number | null;
          category_id?: number;
          origin?: string | null;
          weight?: string | null;
          roast?: string | null;
          is_active?: boolean;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      admin_list_users: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          email: string;
          full_name: string | null;
          role: "admin" | "user";
          is_blocked: boolean;
          orders_count: number;
          created_at: string;
        }[];
      };
      admin_update_user_role: {
        Args: { target_id: string; new_role: "admin" | "user" };
        Returns: undefined;
      };
      admin_delete_user: {
        Args: { target_id: string };
        Returns: undefined;
      };
      admin_set_user_blocked: {
        Args: { target_id: string; blocked: boolean };
        Returns: undefined;
      };
      admin_update_user_profile: {
        Args: { target_id: string; new_full_name: string };
        Returns: undefined;
      };
      submit_order_rating: {
        Args: {
          p_order_id: string;
          p_overall_stars: number;
          p_comment: string | null;
          p_items: Json;
        };
        Returns: string;
      };
      get_products_rating_stats: {
        Args: { p_ids: number[] };
        Returns: {
          product_id: number;
          avg_stars: number;
          rating_count: number;
        }[];
      };
      get_product_rating_recent: {
        Args: { p_product_id: number; p_limit?: number };
        Returns: {
          stars: number;
          created_at: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
