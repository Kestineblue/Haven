import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Bed, Bath, Maximize2, MapPin, Star, Truck } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { Listing } from '@/lib/supabase'
import { AuthModal } from '@/components/AuthModal'

interface ListingCardProps {
  listing: Listing
  savedIds?: Set<string>
  onSaveToggle?: (id: string, saved: boolean) => void
}

function formatPrice(price: number | null, unit: string | null, type: string): string {
  if (!price) return 'Price on Request'
  const formatted = new Intl.NumberFormat('en-US').format(price)
  if (type === 'land' && !unit?.includes('/')) return `${formatted} XAF`
  return `${formatted} ${unit ?? 'XAF'}`
}

export function ListingCard({ listing, savedIds, onSaveToggle }: ListingCardProps) {
  const { user } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const isSaved = savedIds?.has(listing.id) ?? false
  const image = listing.images?.[0] ?? 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'

  const badgeColor: Record<string, string> = {
    'Featured':    'bg-primary text-primary-foreground',
    'Prime':       'bg-primary text-primary-foreground',
    'Top Rated':   'bg-primary text-primary-foreground',
    'Superhost':   'bg-primary text-primary-foreground',
    'Top Mover':   'bg-primary text-primary-foreground',
    'Exclusive':   'bg-foreground text-white',
    'New Listing': 'bg-foreground text-white',
    'Verified':    'bg-foreground text-white',
    'Eco Lodge':   'bg-foreground text-white',
  }
  const badgeClass = listing.badge ? (badgeColor[listing.badge] ?? 'bg-secondary text-secondary-foreground') : ''

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) { setAuthOpen(true); return }
    setSaving(true)
    if (isSaved) {
      await supabase.from('saved_listings').delete().eq('listing_id', listing.id).eq('user_id', user.id)
      onSaveToggle?.(listing.id, false)
    } else {
      await supabase.from('saved_listings').insert({ listing_id: listing.id })
      onSaveToggle?.(listing.id, true)
    }
    setSaving(false)
  }

  return (
    <>
      <Link to={`/listing/${listing.id}`} className="group block">
        <div className="rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
          {/* Image */}
          <div className="relative aspect-[4/3] overflow-hidden bg-muted">
            <img
              src={image}
              alt={listing.title}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              loading="lazy"
            />
            {/* Subtle gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            {/* Badge */}
            {listing.badge && (
              <span className={`absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full ${badgeClass} shadow-sm`}>
                {listing.badge}
              </span>
            )}
            {/* Save button */}
            <button
              onClick={handleSave}
              disabled={saving}
              aria-label={isSaved ? 'Unsave listing' : 'Save listing'}
              className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${
                isSaved
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white/90 text-primary hover:bg-white shadow-sm'
              }`}
            >
              <Heart className={`h-4 w-4 transition-transform duration-300 ${isSaved ? 'fill-current scale-110' : ''}`} />
            </button>
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Price */}
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <p className="text-lg font-semibold text-foreground leading-tight transition-colors group-hover:text-primary" style={{ fontFamily: 'var(--font-fraunces)' }}>
                {formatPrice(listing.price, listing.price_unit, listing.type)}
              </p>
              {listing.rating && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground shrink-0">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {listing.rating}
                </span>
              )}
            </div>

            {/* Title */}
            <h3 className="font-medium text-foreground text-sm leading-snug mb-2 line-clamp-2 transition-colors group-hover:text-primary" style={{ fontFamily: 'var(--font-fraunces)' }}>
              {listing.title}
            </h3>

            {/* Location */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
              <MapPin className="h-3 w-3 shrink-0 text-primary" />
              <span className="truncate">{[listing.address, listing.city].filter(Boolean).join(', ')}</span>
            </div>

            {/* Property details */}
            {(listing.type === 'buy' || listing.type === 'rent') && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground pt-3 border-t border-border">
                {listing.bedrooms != null && (
                  <span className="flex items-center gap-1">
                    <Bed className="h-3.5 w-3.5 text-primary" />{listing.bedrooms} bed
                  </span>
                )}
                {listing.bathrooms != null && (
                  <span className="flex items-center gap-1">
                    <Bath className="h-3.5 w-3.5 text-primary" />{listing.bathrooms} bath
                  </span>
                )}
                {listing.sqft != null && (
                  <span className="flex items-center gap-1">
                    <Maximize2 className="h-3.5 w-3.5 text-primary" />{listing.sqft.toLocaleString()} sqft
                  </span>
                )}
              </div>
            )}
            {listing.type === 'land' && listing.sqft != null && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground pt-3 border-t border-border">
                <span className="flex items-center gap-1">
                  <Maximize2 className="h-3.5 w-3.5 text-primary" />{listing.sqft.toLocaleString()} sqft
                </span>
              </div>
            )}
            {listing.type === 'mover' && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-3 border-t border-border">
                <Truck className="h-3.5 w-3.5 text-primary" />
                <span>{listing.host_name}</span>
                {listing.review_count != null && (
                  <span className="ml-auto">{listing.review_count} reviews</span>
                )}
              </div>
            )}
            {listing.type === 'stay' && listing.host_name && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground pt-3 border-t border-border">
                <span>Hosted by {listing.host_name}</span>
                {listing.review_count != null && (
                  <span className="ml-auto">{listing.review_count} reviews</span>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  )
}

export function ListingCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden border border-border bg-card shadow-sm">
      <div className="aspect-[4/3] shimmer-bg" />
      <div className="p-4 space-y-2">
        <div className="h-5 bg-muted rounded w-2/3 animate-pulse" />
        <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
        <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
        <div className="h-3 bg-muted rounded w-full mt-3 pt-3 animate-pulse" />
      </div>
    </div>
  )
}
