import { useState } from 'react'
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { supabase } from '@/lib/supabase'
import { ListingMap } from '@/components/ListingMap'
import { useReveal } from '@/hooks/useReveal'

const DOUALA_COORDS = { lat: 4.0561, lng: 9.7085 }

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const infoRef = useReveal<HTMLDivElement>()
  const formRef = useReveal<HTMLDivElement>()

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email || !form.message) {
      setError('Please fill in your email and message.')
      return
    }
    setSubmitting(true)
    setError(null)

    const { error: insertError } = await supabase.from('inquiries').insert({
      sender_email: form.email,
      sender_name: form.name || null,
      sender_phone: form.phone || null,
      subject: form.subject || null,
      body: form.message,
    })

    setSubmitting(false)

    if (insertError) {
      setError('Something went wrong. Please try again or email us directly.')
      return
    }

    setSubmitted(true)
    setForm({ name: '', email: '', phone: '', subject: '', message: '' })
  }

  return (
    <div className="animate-[fade-in_0.4s_ease-out]">
      {/* Hero — dark bg with custom image */}
      <section className="relative min-h-[380px] flex items-center overflow-hidden bg-haven-dark">
        <div className="absolute inset-0 z-0">
          <img src="/contact-hq.webp" alt="Haven HQ" className="w-full h-full object-cover scale-105" />
          <div className="absolute inset-0 hero-overlay" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="section-label-light mb-4 animate-[fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">Contact Us</p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-tight mb-5 animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]">
            We'd love to hear from you
          </h1>
          <p className="text-white/70 text-base max-w-2xl mx-auto animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.16s_both]">
            Questions, feedback, partnership ideas, or press inquiries — our team is here to help.
          </p>
        </div>
      </section>

      {/* Contact info cards — white bg */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div ref={infoRef} className="reveal grid grid-cols-1 sm:grid-cols-3 gap-4 stagger">
          {[
            { icon: MapPin, title: 'Visit Us', lines: ['Akwa, Douala', 'Cameroon'] },
            { icon: Phone, title: 'Call Us', lines: ['+237 6XX XXX XXX', 'Mon–Fri, 8am–6pm WAT'] },
            { icon: Mail, title: 'Email Us', lines: ['hello@haven.cm', 'press@haven.cm'] },
          ].map((c) => (
            <div key={c.title} className="card-premium p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 mb-4">
                <c.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-sm mb-2">{c.title}</h3>
              {c.lines.map((l) => (
                <p key={l} className="text-xs text-muted-foreground">{l}</p>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Form + Map — cream bg */}
      <section className="section-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div ref={formRef} className="reveal grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form */}
            <div className="rounded-xl border border-border bg-card p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <MessageCircle className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">Send us a message</h2>
              </div>

              {submitted ? (
                <div className="flex flex-col items-center justify-center py-12 text-center animate-[scale-in_0.3s_cubic-bezier(0.22,1,0.36,1)_both]">
                  <CheckCircle2 className="h-14 w-14 text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Message sent!</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mb-6">
                    Thanks for reaching out. Our team will get back to you within 24 hours.
                  </p>
                  <Button variant="outline" onClick={() => setSubmitted(false)} className="hover:border-primary hover:text-primary">
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-xs">Full Name</Label>
                      <Input
                        id="name"
                        value={form.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="Your name"
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="phone" className="text-xs">Phone</Label>
                      <Input
                        id="phone"
                        value={form.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="+237 6XX XXX XXX"
                        className="text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs">Email <span className="text-destructive">*</span></Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="you@example.com"
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="subject" className="text-xs">Subject</Label>
                    <Input
                      id="subject"
                      value={form.subject}
                      onChange={(e) => handleChange('subject', e.target.value)}
                      placeholder="What is this about?"
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="message" className="text-xs">Message <span className="text-destructive">*</span></Label>
                    <Textarea
                      id="message"
                      required
                      value={form.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      placeholder="Tell us how we can help…"
                      rows={5}
                      className="text-sm resize-none"
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-destructive">{error}</p>
                  )}

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground btn-glow"
                  >
                    {submitting ? <Spinner className="h-4 w-4" /> : <><Send className="mr-2 h-4 w-4" />Send Message</>}
                  </Button>
                </form>
              )}
            </div>

            {/* Map */}
            <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
              <div className="p-5 border-b border-border">
                <h2 className="font-semibold text-sm">Find us in Douala</h2>
                <p className="text-xs text-muted-foreground mt-1">Our headquarters in Akwa, Douala, Cameroon.</p>
              </div>
              <div className="h-[400px]">
                <ListingMap
                  lat={DOUALA_COORDS.lat}
                  lng={DOUALA_COORDS.lng}
                  zoom={14}
                  title="Haven HQ — Akwa, Douala"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
