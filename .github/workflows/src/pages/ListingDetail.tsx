import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Heart, MapPin, Bed, Bath, Maximize2, Star, Share2, Phone, Mail, Truck, CheckCircle2, MessageCircle, Send, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import type { Listing } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { AuthModal } from '@/components/AuthModal'
import { ListingMap, getCityCoords } from '@/components/ListingMap'
import NotFound from '@/pages/NotFound'
import ErrorPage from '@/pages/ErrorPage'

function formatPrice(price: number | null, unit: string | null, type: string): string {
  if (!price) return 'Price on Request'
  const formatted = new Intl.NumberFormat('en-US').format(price)
  if (type === 'land' && !unit?.includes('/')) return `${formatted} XAF`
  return `${formatted} ${unit ?? 'XAF'}`
}

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [isSaved, setIsSaved] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatForm, setChatForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [chatSending, setChatSending] = useState(false)
  const [chatSent, setChatSent] = useState(false)
  const [shareCopied, setShareCopied] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setFetchError(false)
    supabase.from('listings').select('*').eq('id', id).maybeSingle().then(({ data, error }) => {
      if (error) {
        setFetchError(true)
      } else {
        setListing(data)
      }
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (!user || !id) return
    supabase.from('saved_listings').select('id').eq('listing_id', id).eq('user_id', user.id).maybeSingle()
      .then(({ data }) => setIsSaved(!!data))
  }, [user, id])

  const handleShare = async () => {
    const shareUrl = window.location.href
    const shareText = `Check out this listing on Haven: ${listing?.title ?? ''}`
    if (navigator.share) {
      try {
        await navigator.share({ title: listing?.title ?? 'Haven Listing', text: shareText, url: shareUrl })
      } catch {
        // user cancelled — no action needed
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl)
        setShareCopied(true)
        setTimeout(() => setShareCopied(false), 2000)
      } catch {
        // clipboard not available
      }
    }
  }

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatForm.email || !chatForm.message) return
    setChatSending(true)
    const { error } = await supabase.from('inquiries').insert({
      listing_id: id,
      sender_email: chatForm.email,
      sender_name: chatForm.name || null,
      sender_phone: chatForm.phone || null,
      body: chatForm.message,
    })
    setChatSending(false)
    if (!error) {
      setChatSent(true)
      setChatForm({ name: '', email: '', phone: '', message: '' })
    }
  }

  const toggleSave = async () => {
    if (!user) { setAuthOpen(true); return }
    setSaving(true)
    if (isSaved) {
      await supabase.from('saved_listings').delete().eq('listing_id', id!).eq('user_id', user.id)
      setIsSaved(false)
    } else {
      await supabase.from('saved_listings').insert({ listing_id: id })
      setIsSaved(true)
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    )
  }

  if (fetchError) {
    return (
      <ErrorPage
        title="Failed to load listing"
        message="We couldn't fetch this listing. Check your internet connection and try again."
        retry={() => {
          setLoading(true)
          setFetchError(false)
          supabase.from('listings').select('*').eq('id', id!).maybeSingle().then(({ data, error }) => {
            if (error) setFetchError(true)
            else setListing(data)
            setLoading(false)
          })
        }}
      />
    )
  }

  if (!listing) {
    return <NotFound />
  }

  const images = listing.images ?? []

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 animate-[fade-in_0.4s_ease-out]">
        {/* Back nav */}
        <button onClick={() => navigate(-1)} className="group flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-5 transition-colors">
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — images + details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="space-y-2">
              <div className="rounded-xl overflow-hidden aspect-[16/9] bg-muted">
                <img
                  src={images[activeImage] ?? 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'}
                  alt={listing.title}
                  className="w-full h-full object-cover transition-transform duration-500"
                />
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                        i === activeImage ? 'border-primary scale-105' : 'border-transparent hover:border-primary/50'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              <div className="flex items-start gap-3 mb-3">
                {listing.badge && (
                  <Badge className="bg-primary text-primary-foreground">{listing.badge}</Badge>
                )}
                {listing.rating && (
                  <span className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <strong>{listing.rating}</strong>
                    <span className="text-muted-foreground">({listing.review_count} reviews)</span>
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-semibold text-foreground mb-2" style={{ fontFamily: 'var(--font-fraunces)' }}>
                {listing.title}
              </h1>

              <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-4">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                {[listing.address, listing.city, listing.country].filter(Boolean).join(', ')}
              </div>

              {/* Property specs */}
              {(listing.bedrooms != null || listing.bathrooms != null || listing.sqft != null) && (
                <div className="flex flex-wrap gap-4 py-4 border-y border-border mb-4 text-sm text-muted-foreground">
                  {listing.bedrooms != null && (
                    <span className="flex items-center gap-1.5"><Bed className="h-4 w-4 text-primary" />{listing.bedrooms} Bedrooms</span>
                  )}
                  {listing.bathrooms != null && (
                    <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-primary" />{listing.bathrooms} Bathrooms</span>
                  )}
                  {listing.sqft != null && (
                    <span className="flex items-center gap-1.5"><Maximize2 className="h-4 w-4 text-primary" />{listing.sqft.toLocaleString()} sqft</span>
                  )}
                </div>
              )}

              {/* Description */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-fraunces)' }}>About this listing</h2>
                <p className="text-muted-foreground leading-relaxed text-sm" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                  {listing.description ?? 'No description provided.'}
                </p>
              </div>

              {/* Amenities */}
              {listing.amenities && listing.amenities.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-3" style={{ fontFamily: 'var(--font-fraunces)' }}>Features & Amenities</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 stagger">
                    {listing.amenities.map((a) => (
                      <div key={a} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                        {a}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="mt-8">
                <h2 className="text-lg font-semibold mb-3" style={{ fontFamily: 'var(--font-fraunces)' }}>Location</h2>
                <div className="rounded-xl overflow-hidden border border-border h-64">
                  <ListingMap
                    {...getCityCoords(listing.city)}
                    zoom={15}
                    title={[listing.address, listing.city].filter(Boolean).join(', ')}
                    showNearby
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right — Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Price card */}
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <p className="text-3xl font-semibold text-foreground mb-1" style={{ fontFamily: 'var(--font-fraunces)' }}>
                  {formatPrice(listing.price, listing.price_unit, listing.type)}
                </p>
                {listing.host_name && (
                  <div className="flex items-center gap-2 mt-3 mb-4 pb-4 border-b border-border">
                    <Avatar size="sm">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {listing.host_name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {listing.type === 'mover' ? 'Moving company' : listing.type === 'stay' ? 'Hosted by' : 'Listed by'}
                      </p>
                      <p className="text-sm font-medium">{listing.host_name}</p>
                    </div>
                  </div>
                )}
                <div className="space-y-2.5">
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-white transition-transform duration-200 hover:scale-[1.02] hover:shadow-md hover:shadow-primary/20"
                    onClick={() => {
                      if (!user) { setAuthOpen(true); return }
                      setContactOpen(true)
                    }}
                  >
                    {listing.type === 'mover' ? <><Truck className="mr-2 h-4 w-4" />Request Quote</> :
                     listing.type === 'stay' ? 'Book Now' : 'Contact Agent'}
                  </Button>
                  <Button
                    variant="outline"
                    className={`w-full gap-2 transition-all duration-200 ${isSaved ? 'border-primary text-primary' : 'hover:border-primary hover:text-primary'}`}
                    onClick={toggleSave}
                    disabled={saving}
                  >
                    {saving ? <Spinner className="h-4 w-4" /> : <Heart className={`h-4 w-4 transition-transform duration-300 ${isSaved ? 'fill-current scale-110' : ''}`} />}
                    {isSaved ? 'Saved' : 'Save Listing'}
                  </Button>
                  <Button variant="ghost" className="w-full gap-2 text-muted-foreground hover:text-primary transition-colors" onClick={handleShare}>
                    {shareCopied ? <><Check className="h-4 w-4 text-primary" />Link Copied</> : <><Share2 className="h-4 w-4" />Share</>}
                  </Button>
                  <Button variant="ghost" className="w-full gap-2 text-muted-foreground hover:text-primary transition-colors" onClick={() => { if (!user) { setAuthOpen(true); return } setChatOpen(true) }}>
                    <MessageCircle className="h-4 w-4" />Chat with Agent
                  </Button>
                </div>
              </div>

              {/* Contact info */}
              {contactOpen && (
                <div className="rounded-xl border border-border bg-card p-5 space-y-3 animate-[scale-in_0.3s_cubic-bezier(0.22,1,0.36,1)_both]">
                  <h3 className="font-semibold text-sm" style={{ fontFamily: 'var(--font-fraunces)' }}>Contact Details</h3>
                  <a href="tel:+237600000000" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <Phone className="h-4 w-4 text-primary" />+237 6XX XXX XXX
                  </a>
                  <a href="mailto:agent@haven.cm" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <Mail className="h-4 w-4 text-primary" />agent@haven.cm
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chat Dialog */}
      {chatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-[fade-in_0.2s_ease-out]" onClick={() => setChatOpen(false)}>
          <div className="w-full max-w-md rounded-2xl bg-card border border-border shadow-xl p-6 animate-[scale-in_0.3s_cubic-bezier(0.22,1,0.36,1)_both]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-sm" style={{ fontFamily: 'var(--font-fraunces)' }}>Chat with Agent</h3>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {chatSent ? (
              <div className="flex flex-col items-center justify-center py-8 text-center animate-[scale-in_0.3s_cubic-bezier(0.22,1,0.36,1)_both]">
                <CheckCircle2 className="h-12 w-12 text-primary mb-3" />
                <h4 className="font-semibold text-sm mb-1">Message sent!</h4>
                <p className="text-xs text-muted-foreground max-w-xs mb-5">The agent will get back to you shortly via email.</p>
                <Button variant="outline" size="sm" onClick={() => { setChatOpen(false); setChatSent(false) }} className="hover:border-primary hover:text-primary">Close</Button>
              </div>
            ) : (
              <form onSubmit={handleChatSubmit} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="chat-name" className="text-xs">Your Name</Label>
                  <Input id="chat-name" value={chatForm.name} onChange={(e) => setChatForm({ ...chatForm, name: e.target.value })} placeholder="Your name" className="text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="chat-email" className="text-xs">Email <span className="text-destructive">*</span></Label>
                    <Input id="chat-email" type="email" required value={chatForm.email} onChange={(e) => setChatForm({ ...chatForm, email: e.target.value })} placeholder="you@example.com" className="text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="chat-phone" className="text-xs">Phone</Label>
                    <Input id="chat-phone" value={chatForm.phone} onChange={(e) => setChatForm({ ...chatForm, phone: e.target.value })} placeholder="+237 6XX XXX XXX" className="text-sm" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="chat-message" className="text-xs">Message <span className="text-destructive">*</span></Label>
                  <Textarea id="chat-message" required value={chatForm.message} onChange={(e) => setChatForm({ ...chatForm, message: e.target.value })} placeholder={`I'm interested in ${listing?.title ?? 'this listing'}…`} rows={4} className="text-sm resize-none" />
                </div>
                <Button type="submit" disabled={chatSending} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                  {chatSending ? <Spinner className="h-4 w-4" /> : <><Send className="mr-2 h-4 w-4" />Send Message</>}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  )
}
