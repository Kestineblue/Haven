import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Home, Building2, Trees, Hotel, Truck, Plus, X, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { AuthModal } from '@/components/AuthModal'
import type { ListingType } from '@/lib/supabase'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const LISTING_TYPES = [
  { key: 'buy' as ListingType,   label: 'Property for Sale',      icon: Home,      desc: 'Houses, apartments, villas' },
  { key: 'rent' as ListingType,  label: 'Property for Rent',      icon: Building2, desc: 'Monthly or weekly rentals' },
  { key: 'land' as ListingType,  label: 'Land for Sale',          icon: Trees,     desc: 'Plots, parcels, farms' },
  { key: 'stay' as ListingType,  label: 'Hotel / Guesthouse Room',icon: Hotel,     desc: 'Nightly or short-stay' },
  { key: 'mover' as ListingType, label: 'Moving Service',         icon: Truck,     desc: 'Residential or commercial' },
]

const PRICE_UNITS: Record<ListingType, { value: string; label: string }[]> = {
  buy:   [{ value: 'XAF',       label: 'XAF (one-time)' }],
  rent:  [{ value: 'XAF/mo',    label: 'XAF / month' }, { value: 'XAF/week', label: 'XAF / week' }],
  land:  [{ value: 'XAF',       label: 'XAF (one-time)' }, { value: 'XAF/sqm', label: 'XAF / sqm' }],
  stay:  [{ value: 'XAF/night', label: 'XAF / night' }, { value: 'XAF/week', label: 'XAF / week' }],
  mover: [{ value: 'XAF',       label: 'XAF (fixed)' }, { value: 'XAF/hr',   label: 'XAF / hour' }],
}

const CITIES = ['Douala','Yaoundé','Kribi','Limbe','Bafoussam','Bamenda','Ngaoundéré','Garoua','Maroua','Ebolowa','Bertoua','Kumba','Other']

const AMENITY_OPTIONS = [
  'WiFi','Air conditioning','Parking','Security','Generator',
  'Swimming pool','Gym','Restaurant','Bar','Breakfast',
  'Kitchenette','Full kitchen','Laundry','Garden','Terrace',
  'Elevator','CCTV','Furnished','Water heater','Satellite TV',
]

const BADGE_OPTIONS = [
  { value: 'none',        label: 'None' },
  { value: 'Featured',    label: 'Featured' },
  { value: 'New Listing', label: 'New Listing' },
  { value: 'Prime',       label: 'Prime' },
  { value: 'Verified',    label: 'Verified' },
  { value: 'Top Rated',   label: 'Top Rated' },
  { value: 'Exclusive',   label: 'Exclusive' },
]

interface FormData {
  type: ListingType
  title: string
  description: string
  price: string
  price_unit: string
  address: string
  city: string
  bedrooms: string
  bathrooms: string
  sqft: string
  amenities: string[]
  images: string[]
  host_name: string
  badge: string
}

const defaultForm: FormData = {
  type: 'buy',
  title: '',
  description: '',
  price: '',
  price_unit: 'XAF',
  address: '',
  city: 'Douala',
  bedrooms: '',
  bathrooms: '',
  sqft: '',
  amenities: [],
  images: ['', '', ''],
  host_name: '',
  badge: 'none',
}

export default function CreateListing() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [authOpen, setAuthOpen] = useState(false)
  const [form, setForm] = useState<FormData>(defaultForm)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const toggleAmenity = (a: string) =>
    set('amenities', form.amenities.includes(a)
      ? form.amenities.filter(x => x !== a)
      : [...form.amenities, a])

  const setImage = (i: number, val: string) => {
    const imgs = [...form.images]
    imgs[i] = val
    set('images', imgs)
  }

  const addImageField = () => {
    if (form.images.length < 8) set('images', [...form.images, ''])
  }

  const removeImageField = (i: number) =>
    set('images', form.images.filter((_, idx) => idx !== i))

  const handleTypeChange = (t: ListingType) => {
    const firstUnit = PRICE_UNITS[t][0].value
    setForm(prev => ({ ...prev, type: t, price_unit: firstUnit }))
  }

  const handleSubmit = async () => {
    if (!user) { setAuthOpen(true); return }
    if (!form.title.trim())     { toast.error('Please enter a listing title'); return }
    if (!form.price)            { toast.error('Please enter a price'); return }
    if (!form.address.trim())   { toast.error('Please enter an address'); return }
    if (!form.host_name.trim()) { toast.error('Please enter your business name'); return }

    setSubmitting(true)
    const cleanImages = form.images.map(u => u.trim()).filter(Boolean)

    const { data, error } = await supabase.from('listings').insert({
      type:        form.type,
      title:       form.title.trim(),
      description: form.description.trim() || null,
      price:       Number(form.price) || null,
      price_unit:  form.price_unit,
      address:     form.address.trim(),
      city:        form.city,
      country:     'Cameroon',
      bedrooms:    form.bedrooms  ? Number(form.bedrooms)  : null,
      bathrooms:   form.bathrooms ? Number(form.bathrooms) : null,
      sqft:        form.sqft      ? Number(form.sqft)      : null,
      amenities:   form.amenities.length > 0 ? form.amenities : null,
      images:      cleanImages.length > 0 ? cleanImages : null,
      host_name:   form.host_name.trim(),
      badge:       (form.badge && form.badge !== 'none') ? form.badge : null,
      owner_id:    user.id,
      is_active:   true,
      is_featured: false,
    }).select('id').single()

    setSubmitting(false)

    if (error) {
      toast.error('Failed to create listing: ' + error.message)
      return
    }

    setSubmitted(true)
    toast.success('Listing submitted!')
    if (data?.id) setTimeout(() => navigate(`/listing/${data.id}`), 2000)
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mx-auto mb-6">
          <CheckCircle2 className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'var(--font-fraunces)' }}>
          Listing submitted!
        </h1>
        <p className="text-muted-foreground mb-6">
          Your listing has been saved. Redirecting you to the listing page…
        </p>
        <Button onClick={() => navigate('/')} variant="outline">Back to Home</Button>
      </div>
    )
  }

  const stepNum = (n: number) => (
    <span className="text-xs font-semibold text-muted-foreground">{n}.</span>
  )

  return (
    <>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 animate-[fade-in_0.4s_ease-out]">
        {/* Header */}
        <div className="mb-8">
          <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">List on Haven</Badge>
          <h1 className="text-3xl font-semibold text-foreground mb-2" style={{ fontFamily: 'var(--font-fraunces)' }}>
            Register your property or service
          </h1>
          <p className="text-muted-foreground text-sm">
            Reach thousands of buyers, renters and travellers across Cameroon. Fill in the details below and we'll publish your listing after a quick review.
          </p>
        </div>

        {/* Auth notice */}
        {!user && (
          <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center justify-between gap-4">
            <p className="text-sm text-foreground">You need to be signed in to submit a listing.</p>
            <Button size="sm" onClick={() => setAuthOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0">
              Sign In / Register
            </Button>
          </div>
        )}

        <div className="space-y-8">
          {/* 1. Type */}
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              {stepNum(1)} What are you listing?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {LISTING_TYPES.map(({ key, label, icon: Icon, desc }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTypeChange(key)}
                  className={cn(
                    'flex items-start gap-3 rounded-xl border p-4 text-left transition-all duration-200',
                    form.type === key
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                      : 'border-border bg-card hover:border-primary/40'
                  )}
                >
                  <div className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg shrink-0 transition-colors',
                    form.type === key ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                  )}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className={cn('text-sm font-medium', form.type === key ? 'text-primary' : 'text-foreground')}>
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <Separator />

          {/* 2. Basic info */}
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              {stepNum(2)} Basic information
            </h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title" className="text-sm font-medium mb-1.5 block">
                  Listing title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={e => set('title', e.target.value)}
                  placeholder="e.g. Modern 3BR Apartment in Bonapriso"
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-sm font-medium mb-1.5 block">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                  placeholder="Describe the property — location highlights, condition, what's included…"
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="host_name" className="text-sm font-medium mb-1.5 block">
                  Your name / business name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="host_name"
                  value={form.host_name}
                  onChange={e => set('host_name', e.target.value)}
                  placeholder="e.g. Camimmo Realty or Jean-Pierre Ndoumbe"
                />
              </div>
            </div>
          </section>

          <Separator />

          {/* 3. Pricing */}
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              {stepNum(3)} Pricing
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price" className="text-sm font-medium mb-1.5 block">
                  Price (XAF) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={form.price}
                  onChange={e => set('price', e.target.value)}
                  placeholder="e.g. 45000"
                  min="0"
                />
              </div>
              <div>
                <Label className="text-sm font-medium mb-1.5 block">Price type</Label>
                <Select value={form.price_unit} onValueChange={v => set('price_unit', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRICE_UNITS[form.type].map(u => (
                      <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          <Separator />

          {/* 4. Location */}
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              {stepNum(4)} Location
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label htmlFor="address" className="text-sm font-medium mb-1.5 block">
                  Street address <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="address"
                  value={form.address}
                  onChange={e => set('address', e.target.value)}
                  placeholder="e.g. Rue des Bananiers, Bonapriso"
                />
              </div>
              <div>
                <Label className="text-sm font-medium mb-1.5 block">City</Label>
                <Select value={form.city} onValueChange={v => set('city', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          {/* 5. Property details (not for movers) */}
          {form.type !== 'mover' && (
            <>
              <Separator />
              <section>
                <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                  {stepNum(5)} Property details
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {form.type !== 'land' && form.type !== 'stay' && (
                    <div>
                      <Label htmlFor="bedrooms" className="text-sm font-medium mb-1.5 block">Bedrooms</Label>
                      <Input id="bedrooms" type="number" value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} placeholder="e.g. 3" min="0" />
                    </div>
                  )}
                  {form.type !== 'land' && (
                    <div>
                      <Label htmlFor="bathrooms" className="text-sm font-medium mb-1.5 block">Bathrooms</Label>
                      <Input id="bathrooms" type="number" value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} placeholder="e.g. 2" min="0" />
                    </div>
                  )}
                  <div>
                    <Label htmlFor="sqft" className="text-sm font-medium mb-1.5 block">
                      {form.type === 'land' ? 'Area (sqm)' : 'Floor area (sqft)'}
                    </Label>
                    <Input id="sqft" type="number" value={form.sqft} onChange={e => set('sqft', e.target.value)} placeholder="e.g. 120" min="0" />
                  </div>
                </div>
              </section>
            </>
          )}

          {/* 6. Amenities */}
          <Separator />
          <section>
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              {stepNum(form.type === 'mover' ? 5 : 6)} Amenities & features
            </h2>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map(a => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={cn(
                    'px-3 py-1.5 rounded-full border text-xs font-medium transition-all duration-200',
                    form.amenities.includes(a)
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                  )}
                >
                  {a}
                </button>
              ))}
            </div>
          </section>

          {/* 7. Photos */}
          <Separator />
          <section>
            <h2 className="text-base font-semibold text-foreground mb-1 flex items-center gap-2">
              {stepNum(form.type === 'mover' ? 6 : 7)} Photo URLs
            </h2>
            <p className="text-xs text-muted-foreground mb-4">Paste direct image URLs (up to 8). Use Unsplash, Cloudinary, etc.</p>
            <div className="space-y-2">
              {form.images.map((img, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={img}
                    onChange={e => setImage(i, e.target.value)}
                    placeholder={`Photo URL ${i + 1}`}
                    className="flex-1 text-sm"
                  />
                  {form.images.length > 1 && (
                    <button type="button" onClick={() => removeImageField(i)} className="p-2 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              {form.images.length < 8 && (
                <Button type="button" variant="outline" size="sm" onClick={addImageField} className="gap-1.5 text-xs">
                  <Plus className="h-3.5 w-3.5" />Add photo
                </Button>
              )}
            </div>
          </section>

          {/* 8. Badge */}
          {form.type !== 'mover' && (
            <>
              <Separator />
              <section>
                <h2 className="text-base font-semibold text-foreground mb-1 flex items-center gap-2">
                  {stepNum(8)} Listing badge <span className="text-xs font-normal text-muted-foreground">(optional)</span>
                </h2>
                <p className="text-xs text-muted-foreground mb-4">Badges are subject to Haven verification. We may adjust or remove badges that don't meet our guidelines.</p>
                <Select value={form.badge} onValueChange={v => set('badge', v)}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select badge…" />
                  </SelectTrigger>
                  <SelectContent>
                    {BADGE_OPTIONS.map(b => (
                      <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </section>
            </>
          )}

          {/* Submit */}
          <Separator />
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-muted-foreground max-w-sm">
              By submitting you agree to Haven's listing guidelines. Your listing will be reviewed within 24 hours.
            </p>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 transition-transform duration-200 hover:scale-105"
            >
              {submitting ? 'Submitting…' : 'Submit Listing'}
            </Button>
          </div>
        </div>
      </div>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  )
}
