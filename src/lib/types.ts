export interface ABTest {
  id: string;
  videoTitle: string;
  videoUrl?: string;
  variants: Variant[];
  status: "active" | "completed";
  startDate: string;
  endDate?: string;
  winner?: string; // variant id
  notes?: string;
  createdAt: string;
}

export interface Variant {
  id: string;
  label: string; // "A", "B", "C"
  imageUrl?: string; // data URL or external
  impressions: number;
  clicks: number;
  ctr: number; // computed
  views24h?: number;
  avgViewDuration?: string;
}

export interface CTRSnapshot {
  testId: string;
  variantId: string;
  timestamp: string;
  impressions: number;
  clicks: number;
  ctr: number;
}
