export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  core: {
    Tables: {
      areas: {
        Row: {
          cor: string;
          criado_em: string;
          icone: string;
          id: string;
          nome: string;
          ordem: number;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          cor: string;
          criado_em?: string;
          icone: string;
          id?: string;
          nome: string;
          ordem?: number;
          usuario_id?: string;
        };
        Update: {
          cor?: string;
          criado_em?: string;
          icone?: string;
          id?: string;
          nome?: string;
          ordem?: number;
          usuario_id?: string;
        };
        Relationships: [];
      };
      chave_recuperacao: {
        Row: {
          criado_em: string;
          hash: string;
          id: string;
          usado_em: string | null;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          criado_em?: string;
          hash: string;
          id?: string;
          usado_em?: string | null;
          usuario_id?: string;
        };
        Update: {
          criado_em?: string;
          hash?: string;
          id?: string;
          usado_em?: string | null;
          usuario_id?: string;
        };
        Relationships: [];
      };
      eventos: {
        Row: {
          criado_em: string;
          dados: NonNullable<Json>;
          id: string;
          servico_origem: string;
          tipo: string;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          criado_em?: string;
          dados?: NonNullable<Json>;
          id?: string;
          servico_origem: string;
          tipo: string;
          usuario_id?: string;
        };
        Update: {
          criado_em?: string;
          dados?: NonNullable<Json>;
          id?: string;
          servico_origem?: string;
          tipo?: string;
          usuario_id?: string;
        };
        Relationships: [];
      };
      inbox: {
        Row: {
          criado_em: string;
          id: string;
          lida: boolean;
          lida_em: string | null;
          origem_id: string | null;
          origem_servico: string | null;
          titulo: string;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          criado_em?: string;
          id?: string;
          lida?: boolean;
          lida_em?: string | null;
          origem_id?: string | null;
          origem_servico?: string | null;
          titulo: string;
          usuario_id?: string;
        };
        Update: {
          criado_em?: string;
          id?: string;
          lida?: boolean;
          lida_em?: string | null;
          origem_id?: string | null;
          origem_servico?: string | null;
          titulo?: string;
          usuario_id?: string;
        };
        Relationships: [];
      };
      notificacoes: {
        Row: {
          canal: string;
          corpo: string | null;
          criado_em: string;
          enviada_em: string | null;
          evento_id: string | null;
          id: string;
          lida_em: string | null;
          prioridade: string;
          titulo: string;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          canal: string;
          corpo?: string | null;
          criado_em?: string;
          enviada_em?: string | null;
          evento_id?: string | null;
          id?: string;
          lida_em?: string | null;
          prioridade?: string;
          titulo: string;
          usuario_id?: string;
        };
        Update: {
          canal?: string;
          corpo?: string | null;
          criado_em?: string;
          enviada_em?: string | null;
          evento_id?: string | null;
          id?: string;
          lida_em?: string | null;
          prioridade?: string;
          titulo?: string;
          usuario_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notificacoes_evento_id_fkey";
            columns: ["evento_id"];
            isOneToOne: false;
            referencedRelation: "eventos";
            referencedColumns: ["id"];
          },
        ];
      };
      perfil: {
        Row: {
          atualizado_em: string;
          avatar_url: string | null;
          criado_em: string;
          id: string;
          idioma: string;
          inicio_semana: number;
          moeda: string;
          nome: string | null;
          tema: string;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          avatar_url?: string | null;
          criado_em?: string;
          id: string;
          idioma?: string;
          inicio_semana?: number;
          moeda?: string;
          nome?: string | null;
          tema?: string;
        };
        Update: {
          atualizado_em?: string;
          avatar_url?: string | null;
          criado_em?: string;
          id?: string;
          idioma?: string;
          inicio_semana?: number;
          moeda?: string;
          nome?: string | null;
          tema?: string;
        };
        Relationships: [];
      };
      perfil_hermes: {
        Row: {
          area_prioritaria: string | null;
          atualizado_em: string;
          estilo_comunicacao: string | null;
          id: string;
          nivel_proatividade: string | null;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          area_prioritaria?: string | null;
          atualizado_em?: string;
          estilo_comunicacao?: string | null;
          id?: string;
          nivel_proatividade?: string | null;
          usuario_id?: string;
        };
        Update: {
          area_prioritaria?: string | null;
          atualizado_em?: string;
          estilo_comunicacao?: string | null;
          id?: string;
          nivel_proatividade?: string | null;
          usuario_id?: string;
        };
        Relationships: [];
      };
      perfil_hermes_notas: {
        Row: {
          categoria: string | null;
          criado_em: string;
          id: string;
          origem_evento: string | null;
          texto: string;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          categoria?: string | null;
          criado_em?: string;
          id?: string;
          origem_evento?: string | null;
          texto: string;
          usuario_id?: string;
        };
        Update: {
          categoria?: string | null;
          criado_em?: string;
          id?: string;
          origem_evento?: string | null;
          texto?: string;
          usuario_id?: string;
        };
        Relationships: [];
      };
      servicos_ativos: {
        Row: {
          ativado_em: string;
          ativo: boolean;
          servico_id: string;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          ativado_em?: string;
          ativo?: boolean;
          servico_id: string;
          usuario_id?: string;
        };
        Update: {
          ativado_em?: string;
          ativo?: boolean;
          servico_id?: string;
          usuario_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      gerar_chave_recuperacao: { Args: Record<PropertyKey, never>; Returns: string };
      verificar_chave_recuperacao: { Args: { p_codigo: string; p_email: string }; Returns: string };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  core: {
    Enums: {},
  },
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
