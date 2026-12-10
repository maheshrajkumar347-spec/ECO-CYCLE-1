export type UserRole = 'citizen' | 'collector' | 'recycler' | 'government' | 'super_admin';

export interface User {
  id: number;
  role: UserRole;
  full_name: string;
  email?: string;
  phone: string;
  wallet_balance: number;
  profile?: any;
}

export interface WasteCategory {
  id: number;
  name: string;
  category_code: string;
  description: string;
  base_price_per_kg: number;
  carbon_factor_kg_per_kg: number;
  icon_name: string;
  is_active: boolean;
}

export interface PickupRequest {
  id: number;
  booking_reference: string;
  citizen_id: number;
  collector_id?: number;
  category_id: number;
  category_name?: string;
  status: 'pending' | 'accepted' | 'on_the_way' | 'arrived' | 'collecting' | 'completed' | 'cancelled';
  estimated_weight_kg: number;
  actual_weight_kg?: number;
  estimated_amount: number;
  final_amount: number;
  carbon_saved_kg: number;
  eco_points_awarded: number;
  pickup_date: string;
  pickup_time_slot: string;
  pickup_address: string;
  pickup_latitude: number;
  pickup_longitude: number;
  additional_notes?: string;
  before_photo_url?: string;
  after_photo_url?: string;
  digital_receipt_number?: string;
  payment_mode: string;
  payment_status: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  citizen_name?: string;
  citizen_phone?: string;
  collector_name?: string;
  collector_phone?: string;
  collector_vehicle?: string;
  collector_latitude?: number;
  collector_longitude?: number;
  collector_rating?: number;
}

export interface AIAnalysisResult {
  predicted_category: string;
  category_code: string;
  category_id: number;
  confidence_score: number;
  estimated_weight_kg: number;
  estimated_market_price: number;
  recyclability_percentage: number;
  carbon_factor: number;
  estimated_co2_saved_kg: number;
  hazard_detected: boolean;
  hazard_type?: string;
  ai_suggestions: string;
  item_breakdown: Array<{
    item_name: string;
    approx_share_kg: number;
    unit_rate: number;
  }>;
}

export interface MarketplaceListing {
  id: number;
  seller_collector_id: number;
  seller_name: string;
  seller_phone: string;
  category_id: number;
  category_name: string;
  available_weight_kg: number;
  asking_price_per_kg: number;
  total_batch_value: number;
  location_hub: string;
  quality_grade: string;
  status: string;
  created_at: string;
}

export interface RecyclingBatch {
  id: number;
  batch_number: string;
  material_type: string;
  input_weight_tonnes: number;
  output_weight_tonnes: number;
  processing_stage: string;
  carbon_credits_earned: number;
  started_at: string;
}

export interface LeaderboardUser {
  rank: number;
  citizen_name: string;
  ward: string;
  total_recycled_kg: number;
  carbon_saved_kg: number;
  eco_points: number;
  tier: string;
}

export interface BadgeItem {
  id: number;
  name: string;
  code: string;
  description: string;
  required_kg: number;
  bonus_points: number;
  icon_name: string;
  is_unlocked: boolean;
  progress_percentage: number;
}

export interface CouponItem {
  id: number;
  title: string;
  code: string;
  brand_partner: string;
  discount_text: string;
  points_required: number;
  expiry_date: string;
}

export interface CertificateItem {
  id: number;
  certificate_number: string;
  citizen_name: string;
  title: string;
  total_kg_certified: number;
  carbon_saved_certified: number;
  trees_saved_equivalent: number;
  qr_verification_code: string;
  issue_date: string;
}

export interface ComplaintItem {
  id: number;
  complaint_ticket: string;
  citizen_id: number;
  citizen_name?: string;
  collector_id?: number;
  collector_name?: string;
  pickup_id?: number;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  resolution_notes?: string;
  created_at: string;
  replies: Array<{
    id: number;
    author_name: string;
    message: string;
    created_at: string;
  }>;
}
