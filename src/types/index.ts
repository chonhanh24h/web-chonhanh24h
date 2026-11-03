// ─── Shared domain types ─────────────────────────────────────────────────────

export interface Category {
  _id: string;
  alias: string;
  name: string;
  level: number;
  parent_id: string | null;
}

export interface Area {
  alias: string;
  name: string;
}

/** Slim shape consumed by SearchBar */
export interface SearchOption {
  value: string;
  label: string;
  level?: number;
  parent_id?: string;
  _id?: string;
}

