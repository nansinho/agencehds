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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          created_at: string
          event_name: string
          event_type: string
          id: string
          metadata: Json | null
          page_url: string | null
          referrer: string | null
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_name: string
          event_type: string
          id?: string
          metadata?: Json | null
          page_url?: string | null
          referrer?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_name?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          page_url?: string | null
          referrer?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      analytics_page_views: {
        Row: {
          created_at: string | null
          duration_seconds: number | null
          id: string
          page_title: string | null
          page_url: string
          session_id: string
        }
        Insert: {
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          page_title?: string | null
          page_url: string
          session_id: string
        }
        Update: {
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          page_title?: string | null
          page_url?: string
          session_id?: string
        }
        Relationships: []
      }
      analytics_sessions: {
        Row: {
          created_at: string | null
          id: string
          ip_address: string | null
          landing_page: string | null
          last_seen_at: string | null
          page_views: number | null
          referrer: string | null
          session_id: string
          user_agent: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          ip_address?: string | null
          landing_page?: string | null
          last_seen_at?: string | null
          page_views?: number | null
          referrer?: string | null
          session_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          ip_address?: string | null
          landing_page?: string | null
          last_seen_at?: string | null
          page_views?: number | null
          referrer?: string | null
          session_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      blog_comments: {
        Row: {
          author_email: string
          author_name: string
          content: string
          created_at: string | null
          id: string
          post_id: string
          status: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          author_email: string
          author_name: string
          content: string
          created_at?: string | null
          id?: string
          post_id: string
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          author_email?: string
          author_name?: string
          content?: string
          created_at?: string | null
          id?: string
          post_id?: string
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          category: string | null
          content: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          published_at: string | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          slug: string
          status: string
          tags: Json | null
          title: string
          updated_at: string
          views_count: number | null
        }
        Insert: {
          author_id?: string | null
          category?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published_at?: string | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug: string
          status?: string
          tags?: Json | null
          title: string
          updated_at?: string
          views_count?: number | null
        }
        Update: {
          author_id?: string | null
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published_at?: string | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string
          status?: string
          tags?: Json | null
          title?: string
          updated_at?: string
          views_count?: number | null
        }
        Relationships: []
      }
      city_pages: {
        Row: {
          code_postal: string | null
          contenu: string
          created_at: string | null
          departement: string
          hero_image: string | null
          id: string
          liens_externes: Json | null
          meta_description: string
          meta_title: string
          nom: string
          region: string
          service_images: Json | null
          slug: string
          statut: string
          updated_at: string | null
        }
        Insert: {
          code_postal?: string | null
          contenu: string
          created_at?: string | null
          departement: string
          hero_image?: string | null
          id?: string
          liens_externes?: Json | null
          meta_description: string
          meta_title: string
          nom: string
          region: string
          service_images?: Json | null
          slug: string
          statut?: string
          updated_at?: string | null
        }
        Update: {
          code_postal?: string | null
          contenu?: string
          created_at?: string | null
          departement?: string
          hero_image?: string | null
          id?: string
          liens_externes?: Json | null
          meta_description?: string
          meta_title?: string
          nom?: string
          region?: string
          service_images?: Json | null
          slug?: string
          statut?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      client_access: {
        Row: {
          granted_at: string | null
          id: string
          order_id: string
          user_id: string
        }
        Insert: {
          granted_at?: string | null
          id?: string
          order_id: string
          user_id: string
        }
        Update: {
          granted_at?: string | null
          id?: string
          order_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_access_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      client_api_configs: {
        Row: {
          api_key_encrypted: string | null
          config_data: Json | null
          created_at: string | null
          id: string
          is_active: boolean | null
          order_id: string
          service_name: string
          updated_at: string | null
        }
        Insert: {
          api_key_encrypted?: string | null
          config_data?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          order_id: string
          service_name: string
          updated_at?: string | null
        }
        Update: {
          api_key_encrypted?: string | null
          config_data?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          order_id?: string
          service_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_api_configs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string | null
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          status: string
          subject: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          status?: string
          subject: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          status?: string
          subject?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      deliverables: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          feedback: string | null
          file_url: string | null
          id: string
          order_id: string
          status: string | null
          submitted_at: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          feedback?: string | null
          file_url?: string | null
          id?: string
          order_id: string
          status?: string | null
          submitted_at?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          feedback?: string | null
          file_url?: string | null
          id?: string
          order_id?: string
          status?: string | null
          submitted_at?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deliverables_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      email_settings: {
        Row: {
          created_at: string | null
          footer_text: string | null
          from_email: string
          from_name: string
          id: string
          reply_to_email: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          footer_text?: string | null
          from_email?: string
          from_name?: string
          id?: string
          reply_to_email?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          footer_text?: string | null
          from_email?: string
          from_name?: string
          id?: string
          reply_to_email?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          created_at: string | null
          description: string | null
          html_content: string
          id: string
          is_active: boolean | null
          subject: string
          template_key: string
          updated_at: string | null
          variables: Json | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          html_content: string
          id?: string
          is_active?: boolean | null
          subject: string
          template_key: string
          updated_at?: string | null
          variables?: Json | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          html_content?: string
          id?: string
          is_active?: boolean | null
          subject?: string
          template_key?: string
          updated_at?: string | null
          variables?: Json | null
        }
        Relationships: []
      }
      hourly_packages: {
        Row: {
          created_at: string | null
          discount: number | null
          display_order: number | null
          features: Json
          hours: number
          id: string
          is_active: boolean | null
          name: string
          popular: boolean | null
          price_per_hour: number
          total_price: number
          updated_at: string | null
          validity: string
        }
        Insert: {
          created_at?: string | null
          discount?: number | null
          display_order?: number | null
          features?: Json
          hours: number
          id: string
          is_active?: boolean | null
          name: string
          popular?: boolean | null
          price_per_hour: number
          total_price: number
          updated_at?: string | null
          validity: string
        }
        Update: {
          created_at?: string | null
          discount?: number | null
          display_order?: number | null
          features?: Json
          hours?: number
          id?: string
          is_active?: boolean | null
          name?: string
          popular?: boolean | null
          price_per_hour?: number
          total_price?: number
          updated_at?: string | null
          validity?: string
        }
        Relationships: []
      }
      indexation_tracking: {
        Row: {
          created_at: string | null
          error_message: string | null
          google_clicks: number | null
          google_impressions: number | null
          google_position: number | null
          id: string
          indexed_at: string | null
          last_checked_at: string | null
          page_title: string
          page_url: string
          priority: number | null
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          google_clicks?: number | null
          google_impressions?: number | null
          google_position?: number | null
          id?: string
          indexed_at?: string | null
          last_checked_at?: string | null
          page_title: string
          page_url: string
          priority?: number | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          google_clicks?: number | null
          google_impressions?: number | null
          google_position?: number | null
          id?: string
          indexed_at?: string | null
          last_checked_at?: string | null
          page_title?: string
          page_url?: string
          priority?: number | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount: number
          created_at: string
          customer_email: string
          customer_name: string
          due_date: string | null
          id: string
          invoice_number: string
          items: Json | null
          notes: string | null
          order_id: string | null
          paid_at: string | null
          payment_method: string | null
          status: string
          tax_amount: number | null
          total_amount: number
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          customer_email: string
          customer_name: string
          due_date?: string | null
          id?: string
          invoice_number: string
          items?: Json | null
          notes?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_method?: string | null
          status?: string
          tax_amount?: number | null
          total_amount: number
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          customer_email?: string
          customer_name?: string
          due_date?: string | null
          id?: string
          invoice_number?: string
          items?: Json | null
          notes?: string | null
          order_id?: string | null
          paid_at?: string | null
          payment_method?: string | null
          status?: string
          tax_amount?: number | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_offers: {
        Row: {
          categories: Json
          created_at: string | null
          description: string
          display_order: number | null
          features: Json
          id: string
          is_active: boolean | null
          monthly_price: number
          monthly_price_12_months: number
          monthly_price_24_months: number
          monthly_price_6_months: number
          name: string
          popular: boolean | null
          updated_at: string | null
        }
        Insert: {
          categories?: Json
          created_at?: string | null
          description: string
          display_order?: number | null
          features?: Json
          id: string
          is_active?: boolean | null
          monthly_price: number
          monthly_price_12_months: number
          monthly_price_24_months: number
          monthly_price_6_months: number
          name: string
          popular?: boolean | null
          updated_at?: string | null
        }
        Update: {
          categories?: Json
          created_at?: string | null
          description?: string
          display_order?: number | null
          features?: Json
          id?: string
          is_active?: boolean | null
          monthly_price?: number
          monthly_price_12_months?: number
          monthly_price_24_months?: number
          monthly_price_6_months?: number
          name?: string
          popular?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      newsletter_campaigns: {
        Row: {
          click_count: number | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          open_count: number | null
          sent_at: string | null
          sent_count: number | null
          status: string
          subject: string
          title: string
        }
        Insert: {
          click_count?: number | null
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          open_count?: number | null
          sent_at?: string | null
          sent_count?: number | null
          status?: string
          subject: string
          title: string
        }
        Update: {
          click_count?: number | null
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          open_count?: number | null
          sent_at?: string | null
          sent_count?: number | null
          status?: string
          subject?: string
          title?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          email: string
          id: string
          name: string | null
          source: string | null
          status: string
          subscribed_at: string
          tags: Json | null
          unsubscribed_at: string | null
        }
        Insert: {
          email: string
          id?: string
          name?: string | null
          source?: string | null
          status?: string
          subscribed_at?: string
          tags?: Json | null
          unsubscribed_at?: string | null
        }
        Update: {
          email?: string
          id?: string
          name?: string | null
          source?: string | null
          status?: string
          subscribed_at?: string
          tags?: Json | null
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          message: string
          read: boolean | null
          ticket_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          read?: boolean | null
          ticket_id?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          read?: boolean | null
          ticket_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      offer_categories: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      offers: {
        Row: {
          category: string
          created_at: string | null
          description: string
          display_order: number | null
          features: Json
          id: string
          is_active: boolean | null
          monthly_price: number
          name: string
          recommended: boolean | null
          setup_price: number
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          description: string
          display_order?: number | null
          features?: Json
          id: string
          is_active?: boolean | null
          monthly_price: number
          name: string
          recommended?: boolean | null
          setup_price: number
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string
          display_order?: number | null
          features?: Json
          id?: string
          is_active?: boolean | null
          monthly_price?: number
          name?: string
          recommended?: boolean | null
          setup_price?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string | null
          customer_company: string | null
          customer_email: string
          customer_name: string
          customer_phone: string | null
          id: string
          monthly_price: number
          offer_type: string
          options: Json | null
          payment_status: string
          setup_price: number
          status: string
          stripe_customer_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          total_first_payment: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_company?: string | null
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          id?: string
          monthly_price?: number
          offer_type: string
          options?: Json | null
          payment_status?: string
          setup_price: number
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          total_first_payment: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_company?: string | null
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          id?: string
          monthly_price?: number
          offer_type?: string
          options?: Json | null
          payment_status?: string
          setup_price?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          total_first_payment?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      pricing_rules: {
        Row: {
          conditions: Json
          created_at: string
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean | null
          name: string
          priority: number | null
          rule_type: string
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          conditions: Json
          created_at?: string
          discount_type: string
          discount_value: number
          id?: string
          is_active?: boolean | null
          name: string
          priority?: number | null
          rule_type: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          conditions?: Json
          created_at?: string
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          name?: string
          priority?: number | null
          rule_type?: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      project_updates: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string
          id: string
          order_id: string
          status: string | null
          title: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description: string
          id?: string
          order_id: string
          status?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string
          id?: string
          order_id?: string
          status?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_updates_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          category: string
          client_logo: string | null
          client_name: string | null
          created_at: string
          description: string
          end_date: string | null
          featured: boolean | null
          featured_image: string
          gallery_images: Json | null
          github_url: string | null
          id: string
          order_index: number | null
          project_url: string | null
          short_description: string | null
          slug: string
          start_date: string | null
          status: string
          technologies: Json | null
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          client_logo?: string | null
          client_name?: string | null
          created_at?: string
          description: string
          end_date?: string | null
          featured?: boolean | null
          featured_image: string
          gallery_images?: Json | null
          github_url?: string | null
          id?: string
          order_index?: number | null
          project_url?: string | null
          short_description?: string | null
          slug: string
          start_date?: string | null
          status?: string
          technologies?: Json | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          client_logo?: string | null
          client_name?: string | null
          created_at?: string
          description?: string
          end_date?: string | null
          featured?: boolean | null
          featured_image?: string
          gallery_images?: Json | null
          github_url?: string | null
          id?: string
          order_index?: number | null
          project_url?: string | null
          short_description?: string | null
          slug?: string
          start_date?: string | null
          status?: string
          technologies?: Json | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      quote_requests: {
        Row: {
          admin_notes: string | null
          company_name: string
          company_size: string | null
          contact_email: string
          contact_name: string
          contact_phone: string | null
          created_at: string
          desired_deadline: string | null
          estimated_budget: string | null
          id: string
          monthly_price: number
          offer_name: string
          offer_type: string
          priority: string
          project_description: string | null
          referrer: string | null
          selected_options: Json | null
          setup_price: number
          status: string
          total_estimate: number
          updated_at: string
          user_agent: string | null
          website_url: string | null
        }
        Insert: {
          admin_notes?: string | null
          company_name: string
          company_size?: string | null
          contact_email: string
          contact_name: string
          contact_phone?: string | null
          created_at?: string
          desired_deadline?: string | null
          estimated_budget?: string | null
          id?: string
          monthly_price?: number
          offer_name: string
          offer_type: string
          priority?: string
          project_description?: string | null
          referrer?: string | null
          selected_options?: Json | null
          setup_price?: number
          status?: string
          total_estimate?: number
          updated_at?: string
          user_agent?: string | null
          website_url?: string | null
        }
        Update: {
          admin_notes?: string | null
          company_name?: string
          company_size?: string | null
          contact_email?: string
          contact_name?: string
          contact_phone?: string | null
          created_at?: string
          desired_deadline?: string | null
          estimated_budget?: string | null
          id?: string
          monthly_price?: number
          offer_name?: string
          offer_type?: string
          priority?: string
          project_description?: string | null
          referrer?: string | null
          selected_options?: Json | null
          setup_price?: number
          status?: string
          total_estimate?: number
          updated_at?: string
          user_agent?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      security_logs: {
        Row: {
          created_at: string
          details: string | null
          event_type: string
          id: string
          ip_address: string | null
          severity: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          details?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          severity?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          details?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          severity?: string
          user_id?: string | null
        }
        Relationships: []
      }
      seo_settings: {
        Row: {
          canonical_url: string | null
          created_at: string
          description: string | null
          id: string
          keywords: string | null
          og_image: string | null
          page_path: string
          robots: string | null
          schema_markup: Json | null
          title: string | null
          updated_at: string
        }
        Insert: {
          canonical_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          keywords?: string | null
          og_image?: string | null
          page_path: string
          robots?: string | null
          schema_markup?: Json | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          canonical_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          keywords?: string | null
          og_image?: string | null
          page_path?: string
          robots?: string | null
          schema_markup?: Json | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      service_pages: {
        Row: {
          city_name: string
          city_slug: string
          contenu: string
          created_at: string | null
          faq: Json | null
          hero_image: string | null
          id: string
          keywords: string[] | null
          meta_description: string
          meta_title: string
          service_name: string
          service_type: string
          slug: string
          statut: string
          updated_at: string | null
        }
        Insert: {
          city_name: string
          city_slug: string
          contenu: string
          created_at?: string | null
          faq?: Json | null
          hero_image?: string | null
          id?: string
          keywords?: string[] | null
          meta_description: string
          meta_title: string
          service_name: string
          service_type: string
          slug: string
          statut?: string
          updated_at?: string | null
        }
        Update: {
          city_name?: string
          city_slug?: string
          contenu?: string
          created_at?: string | null
          faq?: Json | null
          hero_image?: string | null
          id?: string
          keywords?: string[] | null
          meta_description?: string
          meta_title?: string
          service_name?: string
          service_type?: string
          slug?: string
          statut?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      service_stats: {
        Row: {
          created_at: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          service_key: string
          stat_label: string
          stat_number: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          service_key: string
          stat_label: string
          stat_number: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          service_key?: string
          stat_label?: string
          stat_number?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string | null
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          setting_key: string
          setting_value: Json
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string | null
        }
        Relationships: []
      }
      ticket_comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_ai_response: boolean | null
          is_internal: boolean | null
          ticket_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_ai_response?: boolean | null
          is_internal?: boolean | null
          ticket_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_ai_response?: boolean | null
          is_internal?: boolean | null
          ticket_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_comments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          category: string | null
          closed_at: string | null
          created_at: string | null
          description: string
          id: string
          order_id: string | null
          priority: string
          status: string
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category?: string | null
          closed_at?: string | null
          created_at?: string | null
          description: string
          id?: string
          order_id?: string | null
          priority?: string
          status?: string
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string | null
          closed_at?: string | null
          created_at?: string | null
          description?: string
          id?: string
          order_id?: string | null
          priority?: string
          status?: string
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      time_logs: {
        Row: {
          created_at: string | null
          date: string
          hours: number
          id: string
          logged_by: string | null
          order_id: string
          status: string | null
          task_description: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          date: string
          hours: number
          id?: string
          logged_by?: string | null
          order_id: string
          status?: string | null
          task_description: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          hours?: number
          id?: string
          logged_by?: string | null
          order_id?: string
          status?: string | null
          task_description?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "time_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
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
    }
    Views: {
      blog_comments_public: {
        Row: {
          author_name: string | null
          content: string | null
          created_at: string | null
          id: string | null
          post_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          author_name?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          post_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          author_name?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          post_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      create_quote_request: {
        Args: {
          p_company_name: string
          p_company_size?: string
          p_contact_email: string
          p_contact_name: string
          p_contact_phone?: string
          p_desired_deadline?: string
          p_estimated_budget?: string
          p_monthly_price?: number
          p_offer_name?: string
          p_offer_type?: string
          p_project_description?: string
          p_referrer?: string
          p_selected_options?: Json
          p_setup_price?: number
          p_total_estimate?: number
          p_user_agent?: string
          p_website_url?: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
