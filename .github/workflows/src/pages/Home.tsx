import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Home as HomeIcon, Building2, Trees, Hotel, Truck, ArrowRight, Shield, Zap, Star, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ListingCard, ListingCardSkeleton } from '@/components/ListingCard'
import { SearchSuggest } from '@/components/SearchSuggest'
import { supabase } from '@/lib/supabase'
import type { Listing, ListingType } from '@/lib/supabase'
import { useReveal } from '@/hooks/useReveal'

const modules = [
  { key: 'buy', label: 'Buy', icon: HomeIcon, description: 'Find your dream property', image: '/hero-villa.webp' },
  { key: 'rent', label: 'Rent', icon: Building2, description: 'Short & long-term rentals', image: '/hero-apartments.webp' },
  { key: 'land', label: 'Land', icon: Trees, description: 'Prime plots & parcels', image: '/hero-land.webp' },
  { key: 'stays', label: 'Stays', icon: Hotel, description: 'Hotels & guesthouses', image: '/hero-stays.webp' },
  { key: 'movers', label: 'Movers', icon: Truck, description: 'Professional moving teams', image: '/movers-hero.webp' },
]

const stats = [
  { value: '2,400+', label: 'Active Listings' },
  { value: '850+', label: 'Verified Hosts' },
  { value: '120+', label: 'Moving Partners' },
  { value: '98%', label: 'Satisfaction Rate' },
]

export default function Home() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeModule, setActiveModule] = useState('buy')
  const [featured, setFeatured] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    async function fetchFeatured() {
      const { data } = await supabase
        .from('listings')
        .select('*')
        .eq('is_featured', true)
        .order('created_at', { ascending: false })
        .limit(6)
      setFeatured(data ?? [])
      setLoading(false)
    }
    fetchFeatured()
  }, [])

  const moduleToType: Record<string, ListingType> = {
    buy: 'buy', rent: 'rent', land: 'land', stays: 'stay', movers: 'mover',
  }

  const handleSearch = (q?: string) => {
    const query = q ?? searchQuery
    navigate(`/${activeModule}${query ? `?q=${encodeURIComponent(query)}` : ''}`)
  }

  const handleSaveToggle = (id: string, saved: boolean) => {
    setSavedIds(prev => {
      const next = new Set(prev)
      saved ? next.add(id) : next.delete(id)
      return next
    })
  }

  const statsRef = useReveal<HTMLDivElement>()
  const modulesRef = useReveal<HTMLDivElement>()
  const featuredRef = useReveal<HTMLDivElement>()
  const whyRef = useReveal<HTMLDivElement>()
  const ctaRef = useReveal<HTMLDivElement>()

  return (
    <div className="flex flex-col">
      {/* ──────────── Hero ──────────── */}
      <section className="relative min-h-[600px] flex items-center overflow-hidden bg-haven-dark">
        <div className="absolute inset-0 z-0">
          <img
            src="/hero-villa.webp"
            alt="Luxury villa in Cameroon"
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 hero-overlay" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-28 text-center">
          <p className="section-label-light mb-4 animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.05s_both]">
            Cameroon's #1 Real Estate Platform
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight tracking-tight mb-5 animate-[fade-up_0.7s_cubic-bezier(0.22,1,0.36,1)_0.1s_both]">
            One home for every<br />
            <em className="italic text-gradient-gold">move you make</em>
          </h1>
          <p className="text-base text-white/70 mb-8 max-w-xl mx-auto animate-[fade-up_0.7s_cubic-bezier(0.22,1,0.36,1)_0.2s_both]">
            Buy, rent, explore land, book a stay, or plan your move — all from one platform.
          </p>

          {/* Module Tabs */}
          <div className="flex flex-wrap justify-center gap-1.5 mb-5 animate-[fade-up_0.7s_cubic-bezier(0.22,1,0.36,1)_0.3s_both]">
            {modules.map((m) => (
              <button
                key={m.key}
                onClick={() => setActiveModule(m.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeModule === m.key
                    ? 'bg-primary text-primary-foreground btn-glow'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <m.icon className="h-3.5 w-3.5" />
                {m.label}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="flex gap-2 max-w-xl mx-auto animate-[fade-up_0.7s_cubic-bezier(0.22,1,0.36,1)_0.4s_both]">
            <SearchSuggest
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearch}
              listingType={moduleToType[activeModule]}
              placeholder="Search by city, neighbourhood, or property…"
              className="flex-1"
              inputClassName="h-12 bg-white text-foreground border-0 shadow-lg text-sm"
            />
            <Button
              type="button"
              onClick={() => handleSearch()}
              className="h-12 px-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg text-sm btn-glow"
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </section>

      {/* ──────────── Stats — white bg ──────────── */}
      <section className="border-b border-border">
        <div ref={statsRef} className="reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-semibold text-foreground mb-0.5">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────── Modules — cream bg ──────────── */}
      <section className="section-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div ref={modulesRef} className="reveal text-center mb-12">
            <p className="section-label mb-3">What We Do</p>
            <h2 className="text-3xl font-semibold text-foreground mb-3">
              Everything you need, one platform
            </h2>
            <p className="text-muted-foreground text-sm max-w-lg mx-auto">
              From first viewing to moving day — Haven handles every step of your real estate journey.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 stagger">
            {modules.map((m) => (
              <button
                key={m.key}
                onClick={() => navigate(`/${m.key}`)}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 text-center hover:border-primary hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative z-10 flex flex-col items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-white group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 transition-all duration-300">
                    <m.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm group-hover:text-primary transition-colors">{m.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{m.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────── Featured Listings — white bg ──────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div ref={featuredRef} className="reveal flex items-center justify-between mb-10">
          <div>
            <p className="section-label mb-3">Handpicked</p>
            <h2 className="text-3xl font-semibold text-foreground">Featured listings</h2>
          </div>
          <Button variant="outline" onClick={() => navigate('/buy')} className="hidden sm:flex items-center gap-2 group hover:border-primary hover:text-primary">
            View all <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)
            : featured.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  savedIds={savedIds}
                  onSaveToggle={handleSaveToggle}
                />
              ))
          }
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Button variant="outline" onClick={() => navigate('/buy')}>
            View all listings <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* ──────────── Why Haven — dark bg ──────────── */}
      <section className="section-dark">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
          <div ref={whyRef} className="reveal text-center mb-14">
            <p className="section-label-light mb-3">Why Haven</p>
            <h2 className="text-3xl font-semibold text-white mb-3">Built on trust, designed for you</h2>
            <p className="text-white/60 text-sm max-w-lg mx-auto">
              We verify every listing, vet every agent, and stand behind every transaction.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 stagger">
            {[
              { icon: Shield, title: 'Verified Listings', desc: 'Every property is reviewed by our team. Titles checked, photos verified, agents screened.' },
              { icon: Zap, title: 'Instant Booking', desc: 'Book hotels, schedule movers, and connect with agents — all without leaving the platform.' },
              { icon: Star, title: 'Trusted Reviews', desc: 'Genuine reviews from real buyers, renters, and guests help you make confident decisions.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/5 p-8 hover:bg-white/10 hover:border-primary/30 transition-all duration-300">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 mb-5">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-white mb-2 text-lg">{title}</h3>
                <p className="text-sm text-white/60 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────── CTA — cream bg ──────────── */}
      <section className="section-cream">
        <div ref={ctaRef} className="reveal mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-24 text-center">
          <MapPin className="h-12 w-12 mx-auto mb-6 text-primary" />
          <h2 className="text-3xl sm:text-4xl font-semibold text-foreground mb-4">
            Ready to find your haven?
          </h2>
          <p className="text-muted-foreground mb-8 text-sm max-w-xl mx-auto">
            Join thousands of Cameroonians who trust Haven to buy, rent, and move with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground btn-glow" onClick={() => navigate('/buy')}>
              Browse Properties
            </Button>
            <Button size="lg" variant="outline" className="hover:border-primary hover:text-primary" onClick={() => navigate('/stays')}>
              Book a Stay
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
