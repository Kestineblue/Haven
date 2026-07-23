import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, MapPin, X, ArrowRight, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ListingCard, ListingCardSkeleton } from '@/components/ListingCard'
import { SearchSuggest } from '@/components/SearchSuggest'
import { ListingMap } from '@/components/ListingMap'
import { supabase } from '@/lib/supabase'
import type { Listing, ListingType } from '@/lib/supabase'

interface Step {
  title: string
  desc: string
}

interface InfoCard {
  title: string
  items: string[]
}

interface PageConfig {
  question: string
  subtext: string
  ctaLabel: string
  steps: Step[]
  info: InfoCard[]
  searchPlaceholder: string
}

const PAGE_CONFIG: Record<string, PageConfig> = {
  buy: {
    question: 'Ready to buy your home in Cameroon?',
    subtext:
      'Browse verified properties with guaranteed title deeds across Douala, Yaoundé, and beyond. Every listing is agent-verified before going live.',
    ctaLabel: 'Browse Properties',
    searchPlaceholder: 'Search by city, area, or property name…',
    steps: [
      { title: 'Browse Listings', desc: 'Search by location, bedrooms and budget' },
      { title: 'Book a Viewing', desc: 'Schedule a visit with the listing agent' },
      { title: 'Make an Offer', desc: 'Negotiate price and agree on terms' },
      { title: 'Due Diligence', desc: 'Title deed verified, notary appointed' },
      { title: 'Sign the Deed', desc: 'Notarised sale registered officially' },
      { title: 'Collect Your Keys', desc: 'Ownership legally transferred to you' },
    ],
    info: [
      {
        title: 'Typical Costs',
        items: [
          'Notary fees: 5–7% of property value',
          'Registration tax: ~15%',
          'Agent commission: 3–5% (seller pays)',
          'Legal & admin: ~2–3%',
        ],
      },
      {
        title: 'Documents Needed',
        items: [
          'Valid ID (CNI or passport)',
          'Proof of funds or bank letter',
          'Tax clearance certificate',
          'Marriage/divorce certificate (if applicable)',
        ],
      },
      {
        title: 'Timeline',
        items: [
          'Viewing to offer: 1–2 weeks',
          'Due diligence: 2–4 weeks',
          'Notary & registration: 4–8 weeks',
          'Total: typically 4–12 weeks',
        ],
      },
    ],
  },
  rent: {
    question: 'Looking for the right place to rent?',
    subtext:
      'Explore furnished and unfurnished rentals across Cameroon\'s top neighbourhoods — from city studios to family villas.',
    ctaLabel: 'Browse Rentals',
    searchPlaceholder: 'Search by neighbourhood, area, or property name…',
    steps: [
      { title: 'Browse Rentals', desc: 'Filter by neighbourhood, price and size' },
      { title: 'Schedule Viewing', desc: 'Tour properties that match your needs' },
      { title: 'Submit Application', desc: 'Provide ID and proof of income' },
      { title: 'Pay Deposit', desc: 'Typically 1–3 months rent in advance' },
      { title: 'Sign Lease', desc: 'Review and sign your rental agreement' },
      { title: 'Move In', desc: 'Collect keys and start your tenancy' },
    ],
    info: [
      {
        title: 'Typical Costs',
        items: [
          'Security deposit: 1–3 months rent',
          'Agency fee: ~1 month rent',
          'Advance rent: 1–6 months (varies)',
          'Utilities: usually separate from rent',
        ],
      },
      {
        title: 'Documents Needed',
        items: [
          'Valid ID (CNI or passport)',
          'Proof of income (payslips)',
          'Previous landlord reference',
          'Employment contract (if applicable)',
        ],
      },
      {
        title: 'Timeline',
        items: [
          'Viewing to decision: 1–7 days',
          'Application review: 3–5 days',
          'Deposit & signing: 1–3 days',
          'Move-in: typically 1–4 weeks total',
        ],
      },
    ],
  },
  land: {
    question: 'Want to buy land in Cameroon?',
    subtext:
      'Explore prime plots with verified Titre Foncier across urban and rural Cameroon. Agricultural, residential and commercial zones available.',
    ctaLabel: 'Browse Land Plots',
    searchPlaceholder: 'Search by city, district, or land type…',
    steps: [
      { title: 'Browse Plots', desc: 'Filter by location, size and zoning' },
      { title: 'Site Visit', desc: 'Inspect the land with a licensed agent' },
      { title: 'Verify Title Deed', desc: 'Confirm valid Titre Foncier (TF)' },
      { title: 'Land Survey', desc: 'Professional survey confirms boundaries' },
      { title: 'Notarised Deed', desc: 'Complete the purchase through a notary' },
      { title: 'Title Transfer', desc: 'Land officially registered in your name' },
    ],
    info: [
      {
        title: 'Typical Costs',
        items: [
          'Notary fees: 3–5% of land value',
          'Registration tax: ~15%',
          'Survey fee: 50,000–300,000 XAF',
          'Title transfer: 50,000–150,000 XAF',
        ],
      },
      {
        title: 'What to Verify',
        items: [
          'Valid Titre Foncier (not provisional)',
          'No encumbrances or liens',
          'Correct zoning for intended use',
          'Road and utility access',
        ],
      },
      {
        title: 'Timeline',
        items: [
          'Due diligence: 2–4 weeks',
          'Survey & notary: 3–6 weeks',
          'Title registration: 4–8 weeks',
          'Total: typically 6–16 weeks',
        ],
      },
    ],
  },
  stay: {
    question: 'Need a place to stay in Cameroon?',
    subtext:
      'Book vetted hotels, guesthouses and serviced apartments — from a single night to extended stays across all major cities.',
    ctaLabel: 'Browse Stays',
    searchPlaceholder: 'Search by city, hotel name, or area…',
    steps: [
      { title: 'Search & Filter', desc: 'Filter by location, dates and budget' },
      { title: 'Compare Options', desc: 'Review photos, amenities and ratings' },
      { title: 'Book Instantly', desc: 'Secure your stay with one click' },
      { title: 'Get Confirmation', desc: 'Receive booking via email and SMS' },
      { title: 'Check In', desc: 'Arrive and enjoy your accommodation' },
    ],
    info: [
      {
        title: "What's Typically Included",
        items: [
          'WiFi access',
          'Breakfast (on selected listings)',
          'Daily cleaning service',
          'Reception / concierge',
        ],
      },
      {
        title: 'Booking Policy',
        items: [
          'Free cancellation on most listings',
          'Instant confirmation available',
          'Flexible check-in/out (varies by host)',
          'Contact host directly for long stays',
        ],
      },
      {
        title: 'What to Know',
        items: [
          'Local gov. tax: ~10% (added at checkout)',
          'Payment: cash or mobile money on arrival',
          'ID required at check-in',
          'Damage deposit: varies by property',
        ],
      },
    ],
  },
  mover: {
    question: 'Need help moving in or out?',
    subtext:
      'Connect with trusted, insured moving companies across Cameroon. Residential, commercial and international moves handled professionally.',
    ctaLabel: 'Browse Movers',
    searchPlaceholder: 'Search by city or moving company name…',
    steps: [
      { title: 'Browse Movers', desc: 'Compare companies, reviews and services' },
      { title: 'Request a Quote', desc: 'Get custom pricing for your move' },
      { title: 'Confirm & Schedule', desc: 'Book your preferred date and team' },
      { title: 'Pack & Prepare', desc: 'Label boxes and disconnect appliances' },
      { title: 'Moving Day', desc: 'Team arrives, loads, transports, unloads' },
    ],
    info: [
      {
        title: "What Movers Provide",
        items: [
          'Packing materials and boxes',
          'Labour team (2–6 people)',
          'Transport vehicle',
          'Basic transit insurance',
        ],
      },
      {
        title: 'What You Provide',
        items: [
          'Access to both properties on move day',
          'Clear labelling of fragile items',
          'Parking space for the truck',
          'Any special equipment instructions',
        ],
      },
      {
        title: 'Pricing Guide',
        items: [
          'Studio move: ~50,000–100,000 XAF',
          '2–3 bedroom: ~100,000–250,000 XAF',
          'Long distance: price per km',
          'Tipping: optional, 5–10% of total',
        ],
      },
    ],
  },
}

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
]

interface CityCoord { lat: number; lng: number; zoom: number }

const CITY_COORDS: Record<string, CityCoord> = {
  Douala:       { lat: 4.0561,  lng: 9.7085,  zoom: 12 },
  'Yaoundé':   { lat: 3.8667,  lng: 11.5167, zoom: 12 },
  Kribi:        { lat: 2.9395,  lng: 9.9094,  zoom: 13 },
  'West Region':{ lat: 5.4764,  lng: 10.4175, zoom: 11 },
  Limbe:        { lat: 4.0211,  lng: 9.2009,  zoom: 13 },
}
const CAMEROON_CENTER: CityCoord = { lat: 5.0, lng: 12.0, zoom: 5 }

interface ListingsPageProps {
  type: ListingType
  title: string
  description: string
  heroBg: string
}

export default function ListingsPage({ type, title, heroBg }: ListingsPageProps) {
  const [searchParams] = useSearchParams()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '')
  const [inputQuery, setInputQuery] = useState(searchParams.get('q') ?? '')
  const [sortBy, setSortBy] = useState('newest')
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [cityFilter, setCityFilter] = useState('all')
  const listingsRef = useRef<HTMLDivElement>(null)

  const config = PAGE_CONFIG[type] ?? PAGE_CONFIG.buy

  useEffect(() => {
    fetchListings()
  }, [type, searchQuery, sortBy, cityFilter])

  async function fetchListings() {
    setLoading(true)
    let query = supabase.from('listings').select('*').eq('type', type).eq('is_active', true)

    if (searchQuery) {
      query = query.or(`title.ilike.%${searchQuery}%,city.ilike.%${searchQuery}%,address.ilike.%${searchQuery}%`)
    }
    if (cityFilter !== 'all') {
      query = query.eq('city', cityFilter)
    }
    if (sortBy === 'price_asc') query = query.order('price', { ascending: true })
    else if (sortBy === 'price_desc') query = query.order('price', { ascending: false })
    else if (sortBy === 'rating') query = query.order('rating', { ascending: false, nullsFirst: false })
    else query = query.order('created_at', { ascending: false })

    const { data } = await query
    setListings(data ?? [])
    setLoading(false)
  }


  const clearSearch = () => {
    setInputQuery('')
    setSearchQuery('')
  }

  const handleSaveToggle = (id: string, saved: boolean) => {
    setSavedIds(prev => {
      const next = new Set(prev)
      saved ? next.add(id) : next.delete(id)
      return next
    })
  }

  const scrollToListings = () => {
    listingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const cities = ['all', 'Douala', 'Yaoundé', 'Kribi', 'West Region', 'Limbe']

  return (
    <div>
      {/* ── 1. Hero — answers the question ── */}
      <section className="relative h-[420px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroBg} alt={title} className="w-full h-full object-cover scale-105" />
          <div className="absolute inset-0 bg-foreground/72" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 text-center">
          <Badge className="mb-4 bg-primary/30 text-white border-primary/40 text-xs px-3 py-1 animate-[fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">
            {title}
          </Badge>
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight tracking-tight mb-5 animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            {config.question}
          </h1>
          <p className="text-white/75 text-base max-w-2xl mx-auto mb-8 animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.16s_both]">
            {config.subtext}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.24s_both]">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-transform duration-200 hover:scale-105"
              onClick={scrollToListings}
            >
              {config.ctaLabel} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ── 2. How It Works — step-by-step process ── */}
      <section className="bg-foreground text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold tracking-widest uppercase text-primary/80 mb-2">Step by step</p>
            <h2 className="text-2xl font-semibold text-white" style={{ fontFamily: 'var(--font-fraunces)' }}>
              How It Works
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {config.steps.map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-2 group">
                <div className="relative">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-primary font-semibold text-sm mb-2 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    {i + 1}
                  </div>
                  {i < config.steps.length - 1 && (
                    <div className="hidden lg:block absolute top-5 left-11 w-[calc(100%+1rem)] h-px bg-primary/20" />
                  )}
                </div>
                <p className="text-sm font-semibold text-white">{step.title}</p>
                <p className="text-xs text-white/55 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. Sticky Filters ── */}
      <div className="sticky top-16 z-30 bg-card border-b border-border shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="relative flex-1 max-w-sm">
                <SearchSuggest
                  value={inputQuery}
                  onChange={setInputQuery}
                  onSubmit={(q) => { setSearchQuery(q); setInputQuery(q) }}
                  listingType={type}
                  placeholder={config.searchPlaceholder}
                  inputClassName="h-9 text-sm pl-9"
                />
                {inputQuery && (
                  <button type="button" onClick={clearSearch} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors z-10">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <Button type="button" size="sm" onClick={() => setSearchQuery(inputQuery)} className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 transition-transform duration-200 hover:scale-105">
                <Search className="h-3.5 w-3.5 mr-1" />Search
              </Button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger className="h-9 text-sm w-[130px]">
                  <MapPin className="h-3.5 w-3.5 mr-1 text-primary" />
                  <SelectValue placeholder="City" />
                </SelectTrigger>
                <SelectContent>
                  {cities.map(c => (
                    <SelectItem key={c} value={c}>{c === 'all' ? 'All Cities' : c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-9 text-sm w-[160px]">
                  <SlidersHorizontal className="h-3.5 w-3.5 mr-1 text-primary" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {(searchQuery || cityFilter !== 'all') && (
            <div className="flex items-center gap-2 mt-2 flex-wrap animate-[fade-in_0.3s_ease-out]">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {searchQuery && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  "{searchQuery}"
                  <button onClick={clearSearch} className="hover:text-primary transition-colors"><X className="h-3 w-3" /></button>
                </Badge>
              )}
              {cityFilter !== 'all' && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  {cityFilter}
                  <button onClick={() => setCityFilter('all')} className="hover:text-primary transition-colors"><X className="h-3 w-3" /></button>
                </Badge>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── 4. Content Area ── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">

        {/* Map */}
        {(() => {
          const coords = CITY_COORDS[cityFilter] ?? CAMEROON_CENTER
          return (
            <div className="rounded-xl overflow-hidden border border-border mb-8 h-72 shadow-sm">
              <ListingMap
                key={cityFilter}
                lat={coords.lat}
                lng={coords.lng}
                zoom={coords.zoom}
                title={cityFilter === 'all' ? 'Cameroon' : cityFilter}
                showNearby
              />
            </div>
          )
        })()}

        {/* Key Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {config.info.map((card) => (
            <div key={card.title} className="rounded-xl border border-border bg-card p-5 hover:border-primary/40 transition-colors duration-200">
              <h3 className="font-semibold text-foreground mb-3 text-sm" style={{ fontFamily: 'var(--font-fraunces)' }}>
                {card.title}
              </h3>
              <ul className="space-y-2">
                {card.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <ChevronRight className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Results Count */}
        <div ref={listingsRef} className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted-foreground">
            {loading
              ? 'Loading…'
              : `${listings.length} ${title.toLowerCase()} listing${listings.length !== 1 ? 's' : ''} found${cityFilter !== 'all' ? ` in ${cityFilter}` : ''}`}
          </p>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 stagger">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ListingCardSkeleton key={i} />)
            : listings.length === 0
            ? (
              <div className="col-span-full text-center py-16 text-muted-foreground">
                <MapPin className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium text-foreground">No listings found</p>
                <p className="text-sm mt-1">Try adjusting your search or filters</p>
                <Button variant="outline" className="mt-4" onClick={clearSearch}>
                  Clear filters
                </Button>
              </div>
            )
            : listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                savedIds={savedIds}
                onSaveToggle={handleSaveToggle}
              />
            ))
          }
        </div>
      </div>
    </div>
  )
}
