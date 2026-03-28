// Auto-generated types — regenerate with:
// supabase gen types typescript --linked > web/lib/types/database.ts
//
// This placeholder defines the schema manually until the Supabase project
// is linked. Once linked, run the command above to replace this file.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      folders: {
        Row: {
          id: string;
          name: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      feeds: {
        Row: {
          id: string;
          folder_id: string;
          url: string;
          title: string;
          site_url: string | null;
          priority: "must_read" | "scan" | "low";
          last_polled_at: string | null;
          poll_interval_minutes: number;
          is_active: boolean;
          auth_type: string | null;
          auth_credentials: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          folder_id: string;
          url: string;
          title: string;
          site_url?: string | null;
          priority?: "must_read" | "scan" | "low";
          last_polled_at?: string | null;
          poll_interval_minutes?: number;
          is_active?: boolean;
          auth_type?: string | null;
          auth_credentials?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          folder_id?: string;
          url?: string;
          title?: string;
          site_url?: string | null;
          priority?: "must_read" | "scan" | "low";
          last_polled_at?: string | null;
          poll_interval_minutes?: number;
          is_active?: boolean;
          auth_type?: string | null;
          auth_credentials?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      articles: {
        Row: {
          id: string;
          feed_id: string;
          title: string;
          author: string | null;
          url: string;
          published_at: string | null;
          content: string | null;
          summary: string | null;
          status: "unread" | "queued" | "read" | "archived";
          scroll_position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          feed_id: string;
          title: string;
          author?: string | null;
          url: string;
          published_at?: string | null;
          content?: string | null;
          summary?: string | null;
          status?: "unread" | "queued" | "read" | "archived";
          scroll_position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          feed_id?: string;
          title?: string;
          author?: string | null;
          url?: string;
          published_at?: string | null;
          content?: string | null;
          summary?: string | null;
          status?: "unread" | "queued" | "read" | "archived";
          scroll_position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      highlights: {
        Row: {
          id: string;
          article_id: string;
          text: string;
          note: string | null;
          start_offset: number;
          end_offset: number;
          colour: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          article_id: string;
          text: string;
          note?: string | null;
          start_offset: number;
          end_offset: number;
          colour?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          article_id?: string;
          text?: string;
          note?: string | null;
          start_offset?: number;
          end_offset?: number;
          colour?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      tags: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      article_tags: {
        Row: {
          article_id: string;
          tag_id: string;
        };
        Insert: {
          article_id: string;
          tag_id: string;
        };
        Update: {
          article_id?: string;
          tag_id?: string;
        };
        Relationships: [];
      };
      highlight_tags: {
        Row: {
          highlight_id: string;
          tag_id: string;
        };
        Insert: {
          highlight_id: string;
          tag_id: string;
        };
        Update: {
          highlight_id?: string;
          tag_id?: string;
        };
        Relationships: [];
      };
      article_notes: {
        Row: {
          id: string;
          article_id: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          article_id: string;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          article_id?: string;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      feed_priority: "must_read" | "scan" | "low";
      article_status: "unread" | "queued" | "read" | "archived";
    };
  };
};
