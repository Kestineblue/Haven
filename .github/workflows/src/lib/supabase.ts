import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type ListingType = 'buy' | 'rent' | 'land' | 'stay' | 'mover'

export interface Listing {
  id: string
  type: ListingType
  title: string
  description: string | null
  price: number | null
  price_unit: string | null
  address: string | null
  city: string | null
  country: string | null
  bedrooms: number | null
  bathrooms: number | null
  sqft: number | null
  images: string[] | null
  amenities: string[] | null
  rating: number | null
  review_count: number | null
  badge: string | null
  host_name: string | null
  is_featured: boolean
  is_active: boolean
  owner_id: string | null
  created_at: string
}

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface SavedListing {
  id: string
  user_id: string
  listing_id: string
  created_at: string
  listing?: Listing
}

export interface PaymentMethod {
  id: string
  user_id: string
  type: 'mtn_momo' | 'orange_momo' | 'bitcoin' | 'paypal' | 'virtual_card'
  display_name: string
  details: Record<string, string>
  is_default: boolean
  created_at: string
}
