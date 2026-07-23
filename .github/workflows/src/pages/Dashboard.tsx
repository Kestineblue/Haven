import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { SavedListing, PaymentMethod } from '@/lib/supabase'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import {
  Heart, CreditCard, User, Trash2, Plus, Star,
  Smartphone, Bitcoin, Wallet, LogOut, Home, Building2, Trees, Hotel, Truck,
} from 'lucide-react'
import { ListingCard } from '@/components/ListingCard'

const paymentTypes = [
  { value: 'mtn_momo', label: 'MTN MoMo', icon: Smartphone, color: 'bg-yellow-400 text-yellow-900', description: 'Mobile Money (MTN)' },
  { value: 'orange_momo', label: 'Orange Money', icon: Smartphone, color: 'bg-orange-500 text-white', description: 'Mobile Money (Orange)' },
  { value: 'bitcoin', label: 'Bitcoin', icon: Bitcoin, color: 'bg-amber-500 text-white', description: 'Cryptocurrency' },
  { value: 'paypal', label: 'PayPal', icon: Wallet, color: 'bg-blue-600 text-white', description: 'Online payments' },
  { value: 'virtual_card', label: 'Virtual Card', icon: CreditCard, color: 'bg-foreground text-white', description: 'Visa/Mastercard virtual' },
]

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const defaultTab = searchParams.get('tab') ?? 'overview'

  const [savedListings, setSavedListings] = useState<SavedListing[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [profile, setProfile] = useState({ full_name: '', phone: '' })
  const [loadingSaved, setLoadingSaved] = useState(true)
  const [loadingPayments, setLoadingPayments] = useState(true)
  const [addPaymentOpen, setAddPaymentOpen] = useState(false)
  const [paymentForm, setPaymentForm] = useState({ type: 'mtn_momo', display_name: '', detail: '' })
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)

  useEffect(() => {
    if (!user) { navigate('/'); return }
    fetchSaved()
    fetchPayments()
    fetchProfile()
  }, [user])

  async function fetchSaved() {
    setLoadingSaved(true)
    const { data } = await supabase
      .from('saved_listings')
      .select('*, listing:listings(*)')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
    setSavedListings((data ?? []) as SavedListing[])
    setLoadingSaved(false)
  }

  async function fetchPayments() {
    setLoadingPayments(true)
    const { data } = await supabase
      .from('payment_methods')
      .select('*')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
    setPaymentMethods((data ?? []) as PaymentMethod[])
    setLoadingPayments(false)
  }

  async function fetchProfile() {
    const { data } = await supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('id', user!.id)
      .maybeSingle()
    if (data) setProfile({ full_name: data.full_name ?? '', phone: data.phone ?? '' })
  }

  const removeSaved = async (savedId: string) => {
    await supabase.from('saved_listings').delete().eq('id', savedId)
    setSavedListings(prev => prev.filter(s => s.id !== savedId))
  }

  const addPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setPaymentError(null)
    if (!paymentForm.display_name.trim()) { setPaymentError('Please enter a display name'); return }
    setPaymentLoading(true)
    const { error } = await supabase.from('payment_methods').insert({
      type: paymentForm.type,
      display_name: paymentForm.display_name,
      details: { account: paymentForm.detail },
      is_default: paymentMethods.length === 0,
    })
    setPaymentLoading(false)
    if (error) { setPaymentError(error.message); return }
    setAddPaymentOpen(false)
    setPaymentForm({ type: 'mtn_momo', display_name: '', detail: '' })
    fetchPayments()
  }

  const removePayment = async (id: string) => {
    await supabase.from('payment_methods').delete().eq('id', id)
    setPaymentMethods(prev => prev.filter(p => p.id !== id))
  }

  const setDefault = async (id: string) => {
    await supabase.from('payment_methods').update({ is_default: false }).eq('user_id', user!.id)
    await supabase.from('payment_methods').update({ is_default: true }).eq('id', id)
    fetchPayments()
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    await supabase.from('profiles').upsert({ id: user!.id, ...profile, updated_at: new Date().toISOString() })
    setSavingProfile(false)
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 2000)
  }

  const initials = (user?.user_metadata?.full_name ?? user?.email ?? 'HV')
    .split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)

  const typeDetails = (type: string) => paymentTypes.find(p => p.value === type)

  if (!user) return null

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Avatar size="lg">
            <AvatarFallback className="bg-primary text-primary-foreground text-lg">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-semibold text-foreground" style={{ fontFamily: 'var(--font-fraunces)' }}>
              {profile.full_name || user.user_metadata?.full_name || 'My Dashboard'}
            </h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={signOut} className="gap-2">
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview" className="gap-1.5"><Home className="h-3.5 w-3.5" />Overview</TabsTrigger>
          <TabsTrigger value="saved" className="gap-1.5"><Heart className="h-3.5 w-3.5" />Saved</TabsTrigger>
          <TabsTrigger value="payments" className="gap-1.5"><CreditCard className="h-3.5 w-3.5" />Payments</TabsTrigger>
          <TabsTrigger value="profile" className="gap-1.5"><User className="h-3.5 w-3.5" />Profile</TabsTrigger>
        </TabsList>

        {/* ── Overview ── */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {[
              { icon: Heart, label: 'Saved Listings', value: savedListings.length, color: 'text-primary' },
              { icon: CreditCard, label: 'Payment Methods', value: paymentMethods.length, color: 'text-primary' },
              { icon: Star, label: 'Bookings', value: 0, color: 'text-primary' },
            ].map(({ icon: Icon, label, value, color }) => (
              <Card key={label}>
                <CardContent className="flex items-center gap-4 p-6">
                  <Icon className={`h-8 w-8 ${color}`} />
                  <div>
                    <p className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-fraunces)' }}>{value}</p>
                    <p className="text-sm text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Buy', icon: Home, path: '/buy' },
              { label: 'Rent', icon: Building2, path: '/rent' },
              { label: 'Land', icon: Trees, path: '/land' },
              { label: 'Stays', icon: Hotel, path: '/stays' },
              { label: 'Movers', icon: Truck, path: '/movers' },
            ].map(({ label, icon: Icon, path }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 hover:border-primary hover:shadow-sm transition-all"
              >
                <Icon className="h-6 w-6 text-primary" />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </TabsContent>

        {/* ── Saved ── */}
        <TabsContent value="saved">
          <h2 className="text-xl font-semibold mb-5" style={{ fontFamily: 'var(--font-fraunces)' }}>
            Saved Listings ({savedListings.length})
          </h2>
          {loadingSaved ? (
            <div className="flex items-center justify-center py-12"><Spinner /></div>
          ) : savedListings.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground border border-dashed border-border rounded-xl">
              <Heart className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium text-foreground">No saved listings yet</p>
              <p className="text-sm mt-1">Tap the heart icon on any listing to save it here</p>
              <Button className="mt-4 bg-primary hover:bg-primary/90 text-white" onClick={() => navigate('/buy')}>
                Browse Properties
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedListings.map((s) => s.listing && (
                <div key={s.id} className="relative">
                  <ListingCard listing={s.listing as any} savedIds={new Set([s.listing_id])} />
                  <button
                    onClick={() => removeSaved(s.id)}
                    className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-destructive/90 text-white hover:bg-destructive text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── Payments ── */}
        <TabsContent value="payments">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-semibold" style={{ fontFamily: 'var(--font-fraunces)' }}>Payment Methods</h2>
            <Button size="sm" className="gap-2 bg-primary hover:bg-primary/90 text-white" onClick={() => setAddPaymentOpen(true)}>
              <Plus className="h-4 w-4" />Add Method
            </Button>
          </div>

          {loadingPayments ? (
            <div className="flex items-center justify-center py-12"><Spinner /></div>
          ) : paymentMethods.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-border rounded-xl text-muted-foreground">
              <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium text-foreground">No payment methods yet</p>
              <p className="text-sm mt-1">Add a payment method to book stays and services</p>
              <Button className="mt-4 gap-2 bg-primary hover:bg-primary/90 text-white" onClick={() => setAddPaymentOpen(true)}>
                <Plus className="h-4 w-4" />Add First Method
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {paymentMethods.map((pm) => {
                const details = typeDetails(pm.type)
                if (!details) return null
                return (
                  <Card key={pm.id} className={pm.is_default ? 'border-primary' : ''}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${details.color}`}>
                        <details.icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm truncate">{pm.display_name}</p>
                          {pm.is_default && <Badge className="bg-primary/10 text-primary border-0 text-xs">Default</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground">{details.description}</p>
                        {pm.details?.account && (
                          <p className="text-xs text-muted-foreground mt-0.5">{pm.details.account}</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {!pm.is_default && (
                          <Button variant="outline" size="xs" onClick={() => setDefault(pm.id)}>Set Default</Button>
                        )}
                        <Button variant="ghost" size="icon-xs" className="text-destructive hover:text-destructive" onClick={() => removePayment(pm.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Payment Options Info */}
          <div className="mt-8 rounded-xl border border-border bg-secondary/30 p-5">
            <h3 className="font-semibold text-sm mb-3">Supported Payment Methods</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {paymentTypes.map((pt) => (
                <div key={pt.value} className="flex flex-col items-center gap-2 rounded-lg border border-border bg-card p-3 text-center">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${pt.color}`}>
                    <pt.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium">{pt.label}</span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* ── Profile ── */}
        <TabsContent value="profile">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle style={{ fontFamily: 'var(--font-fraunces)' }}>Edit Profile</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent>
              {profileSaved && (
                <Alert className="mb-4 border-green-200 bg-green-50 text-green-800">
                  <AlertDescription>Profile saved!</AlertDescription>
                </Alert>
              )}
              <form onSubmit={saveProfile} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="full-name">Full Name</Label>
                  <Input
                    id="full-name"
                    value={profile.full_name}
                    onChange={(e) => setProfile(p => ({ ...p, full_name: e.target.value }))}
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={user.email ?? ''} disabled className="opacity-60" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={profile.phone}
                    onChange={(e) => setProfile(p => ({ ...p, phone: e.target.value }))}
                    placeholder="+237 6XX XXX XXX"
                  />
                </div>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white" disabled={savingProfile}>
                  {savingProfile ? <Spinner className="mr-2" /> : null}
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Payment Dialog */}
      <Dialog open={addPaymentOpen} onOpenChange={setAddPaymentOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'var(--font-fraunces)' }}>Add Payment Method</DialogTitle>
          </DialogHeader>
          {paymentError && (
            <Alert variant="destructive">
              <AlertDescription>{paymentError}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={addPayment} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Payment Type</Label>
              <Select value={paymentForm.type} onValueChange={(v) => setPaymentForm(f => ({ ...f, type: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentTypes.map((pt) => (
                    <SelectItem key={pt.value} value={pt.value}>
                      <div className="flex items-center gap-2">
                        <div className={`flex h-5 w-5 items-center justify-center rounded ${pt.color} shrink-0`}>
                          <pt.icon className="h-3 w-3" />
                        </div>
                        {pt.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pm-name">Display Name</Label>
              <Input
                id="pm-name"
                placeholder="e.g. My MTN MoMo, Personal PayPal"
                value={paymentForm.display_name}
                onChange={(e) => setPaymentForm(f => ({ ...f, display_name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pm-detail">
                {paymentForm.type === 'bitcoin' ? 'Wallet Address' :
                 paymentForm.type === 'paypal' ? 'PayPal Email' :
                 paymentForm.type === 'virtual_card' ? 'Card Last 4 Digits' :
                 'Phone Number'}
              </Label>
              <Input
                id="pm-detail"
                placeholder={
                  paymentForm.type === 'bitcoin' ? 'bc1q...' :
                  paymentForm.type === 'paypal' ? 'email@example.com' :
                  paymentForm.type === 'virtual_card' ? '•••• 1234' :
                  '+237 6XX XXX XXX'
                }
                value={paymentForm.detail}
                onChange={(e) => setPaymentForm(f => ({ ...f, detail: e.target.value }))}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddPaymentOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 text-white" disabled={paymentLoading}>
                {paymentLoading ? <Spinner className="mr-2" /> : null}
                Add Method
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
