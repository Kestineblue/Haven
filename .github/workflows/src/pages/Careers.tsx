import { Briefcase, MapPin, Clock, ArrowRight, Heart, Zap, Users, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Link } from 'react-router-dom'
import { useReveal } from '@/hooks/useReveal'

const perks = [
  { icon: Heart, title: 'Health & Wellness', desc: 'Comprehensive health coverage for you and your dependants, plus wellness stipends.' },
  { icon: Zap, title: 'Growth Budget', desc: 'Annual learning and conference budget so you keep leveling up your craft.' },
  { icon: Users, title: 'Flexible Work', desc: 'Hybrid and remote-friendly roles with flexible hours that respect your life.' },
  { icon: TrendingUp, title: 'Equity for All', desc: 'Every full-time team member receives equity — we all own the upside together.' },
]

const openings = [
  { title: 'Senior Product Designer', department: 'Design', location: 'Douala', type: 'Full-time' },
  { title: 'Frontend Engineer (React)', department: 'Engineering', location: 'Remote', type: 'Full-time' },
  { title: 'Backend Engineer (Supabase / Postgres)', department: 'Engineering', location: 'Remote', type: 'Full-time' },
  { title: 'Partnerships Manager', department: 'Operations', location: 'Yaoundé', type: 'Full-time' },
  { title: 'Customer Support Specialist', department: 'Support', location: 'Douala', type: 'Full-time' },
  { title: 'Marketing & Content Lead', department: 'Marketing', location: 'Douala', type: 'Full-time' },
]

export default function Careers() {
  const perksRef = useReveal<HTMLDivElement>()
  const openingsRef = useReveal<HTMLDivElement>()
  const ctaRef = useReveal<HTMLDivElement>()

  return (
    <div className="animate-[fade-in_0.4s_ease-out]">
      {/* Hero — dark bg with custom image */}
      <section className="relative min-h-[420px] flex items-center overflow-hidden bg-haven-dark">
        <div className="absolute inset-0 z-0">
          <img src="/careers-office.webp" alt="Haven office" className="w-full h-full object-cover scale-105" />
          <div className="absolute inset-0 hero-overlay" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="section-label-light mb-4 animate-[fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">Careers</p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-tight mb-5 animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]">
            Build the future of Cameroonian real estate
          </h1>
          <p className="text-white/70 text-base max-w-2xl mx-auto animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.16s_both]">
            We are a small, ambitious team on a mission to make every real estate move in Cameroon simple and safe. Come build with us.
          </p>
        </div>
      </section>

      {/* Perks — white bg */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div ref={perksRef} className="reveal text-center mb-12">
          <p className="section-label mb-3">Why Haven</p>
          <h2 className="text-3xl font-semibold">Benefits & Perks</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger">
          {perks.map((p) => (
            <div key={p.title} className="card-premium p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 mb-4">
                <p.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-sm mb-2">{p.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Openings — cream bg */}
      <section className="section-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div ref={openingsRef} className="reveal text-center mb-12">
            <p className="section-label mb-3">Join The Team</p>
            <h2 className="text-3xl font-semibold">Open Positions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
            {openings.map((job) => (
              <div key={job.title} className="card-premium p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-semibold text-sm">{job.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{job.department}</p>
                  </div>
                  <Badge variant="secondary" className="text-xs">{job.type}</Badge>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-primary" />{job.location}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-primary" />Full-time</span>
                </div>
                <Button asChild size="sm" variant="outline" className="w-full gap-2 hover:border-primary hover:text-primary">
                  <Link to="/contact"><Briefcase className="h-3.5 w-3.5" />Apply Now <ArrowRight className="h-3.5 w-3.5" /></Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — dark bg */}
      <section className="section-dark">
        <div ref={ctaRef} className="reveal relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-3xl font-semibold text-white mb-3">Don't see your role?</h2>
          <p className="text-sm text-white/60 max-w-xl mx-auto mb-6">
            We are always looking for exceptional people. Tell us how you would make Haven better.
          </p>
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground btn-glow">
            <Link to="/contact">Send us a note</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
