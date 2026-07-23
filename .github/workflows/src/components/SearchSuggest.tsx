import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Home, Building2, Trees, Hotel, Truck } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Listing, ListingType } from '@/lib/supabase'
import { cn } from '@/lib/utils'

const TYPE_ICONS: Record<ListingType, React.ElementType> = {
  buy: Home,
  rent: Building2,
  land: Trees,
  stay: Hotel,
  mover: Truck,
}

function compactPrice(price: number | null): string {
  if (!price) return ''
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(price) + ' XAF'
}

interface SearchSuggestProps {
  value: string
  onChange: (v: string) => void
  onSubmit: (q: string) => void
  listingType?: ListingType
  placeholder?: string
  className?: string
  inputClassName?: string
  showIcon?: boolean
}

export function SearchSuggest({
  value,
  onChange,
  onSubmit,
  listingType,
  placeholder = 'Search…',
  className,
  inputClassName,
  showIcon = true,
}: SearchSuggestProps) {
  const navigate = useNavigate()
  const [suggestions, setSuggestions] = useState<Listing[]>([])
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (value.length < 2) {
      setSuggestions([])
      setOpen(false)
      return
    }

    debounceRef.current = setTimeout(async () => {
      let query = supabase
        .from('listings')
        .select('*')
        .eq('is_active', true)
        .or(`title.ilike.%${value}%,city.ilike.%${value}%,address.ilike.%${value}%`)
        .limit(6)

      if (listingType) query = query.eq('type', listingType)

      const { data } = await query
      if (data && data.length > 0) {
        setSuggestions(data)
        setOpen(true)
      } else {
        setSuggestions([])
        setOpen(false)
      }
    }, 280)

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [value, listingType])

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
    if (e.key === 'Enter') {
      setOpen(false)
      onSubmit(value)
    }
  }

  const handleSelect = (listing: Listing) => {
    setOpen(false)
    navigate(`/listing/${listing.id}`)
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div className="relative">
        {showIcon && (
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          className={cn(
            'w-full rounded-md border border-input bg-background text-sm ring-offset-background',
            'placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2',
            'focus-visible:ring-ring focus-visible:ring-offset-2',
            showIcon ? 'pl-9 pr-3 py-2' : 'px-3 py-2',
            inputClassName
          )}
        />
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute top-full mt-1.5 left-0 right-0 z-50 rounded-xl border border-border bg-popover shadow-lg overflow-hidden animate-[scale-in_0.15s_cubic-bezier(0.22,1,0.36,1)]">
          <ul>
            {suggestions.map((listing) => {
              const Icon = TYPE_ICONS[listing.type] ?? MapPin
              return (
                <li key={listing.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(listing)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-accent transition-colors"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 shrink-0">
                      <Icon className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{listing.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {listing.city} · <span className="capitalize">{listing.type}</span>
                      </p>
                    </div>
                    {listing.price && (
                      <span className="text-xs font-medium text-primary shrink-0">{compactPrice(listing.price)}</span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
          <button
            type="button"
            onClick={() => { setOpen(false); onSubmit(value) }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:bg-accent border-t border-border transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            Search all results for "{value}"
          </button>
        </div>
      )}
    </div>
  )
}
