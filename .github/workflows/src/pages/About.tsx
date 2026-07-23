import { Target, Eye, Heart, Users, MapPin, TrendingUp, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { useReveal } from '@/hooks/useReveal'

const values = [
  { icon: ShieldCheck, title: 'Trust & Verification', desc: 'Every listing is agent-verified before going live. We stand behind title deeds, ownership records, and listing accuracy.' },
  { icon: Heart, title: 'People First', desc: 'Whether you are buying, renting, or moving, we design every flow around the human making the move — not the transaction.' },
  { icon: TrendingUp, title: 'Local Impact', desc: 'We partner with Cameroonian agents, hosts, and movers to grow the local economy and create real opportunity.' },
  { icon: Sparkles, title: 'One Platform', desc: 'Buy, rent, explore land, book stays, and plan your move — all in one place. No more juggling five different apps.' },
]

const stats = [
  { value: '5', label: 'Modules in one app' },
  { value: '13+', label: 'Cities covered' },
  { value: '100%', label: 'Verified listings' },
  { value: '24/7', label: 'Support availability' },
]

const milestones = [
  { year: '2024', title: 'The idea is born', desc: 'Founders frustrated with fragmented real estate tools in Cameroon sketch the first Haven wireframes.' },
  { year: '2025', title: 'Platform launch', desc: 'Haven goes live with Buy, Rent, Land, Stays, and Movers modules serving Douala and Yaoundé.' },
  { year: '2026', title: 'Nationwide expansion', desc: 'Coverage extends to 13+ cities across all regions of Cameroon with verified agent partnerships.' },
]

const team = [
  { name: 'Aïcha Nkeng', role: 'Co-founder & CEO', initials: 'AN' },
  { name: 'Jean-Paul Mbarga', role: 'Co-founder & CTO', initials: 'JM' },
  { name: 'Sarah Fotso', role: 'Head of Operations', initials: 'SF' },
  { name: 'Daniel Atangana', role: 'Head of Partnerships', initials: 'DA' },
]

export default function About() {
  const missionRef = useReveal<HTMLDivElement>()
  const statsRef = useReveal<HTMLDivElement>()
  const valuesRef = useReveal<HTMLDivElement>()
  const timelineRef = useReveal<HTMLDivElement>()
  const teamRef = useReveal<HTMLDivElement>()
  const ctaRef = useReveal<HTMLDivElement>()

  return (
    <div className="animate-[fade-in_0.4s_ease-out]">
      {/* Hero — dark bg with custom image */}
      <section className="relative min-h-[420px] flex items-center overflow-hidden bg-haven-dark">
        <div className="absolute inset-0 z-0">
          <img src="/about-city.webp" alt="Douala cityscape" className="w-full h-full object-cover scale-105" />
          <div className="absolute inset-0 hero-overlay" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="section-label-light mb-4 animate-[fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">About Us</p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-tight mb-5 animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]">
            One home for every move you make
          </h1>
          <p className="text-white/70 text-base max-w-2xl mx-auto animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.16s_both]">
            Haven is Cameroon's all-in-one real estate platform — bringing together buying, renting, land, stays, and moving services under a single trusted roof.
          </p>
        </div>
      </section>

      {/* Mission & Vision — white bg */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div ref={missionRef} className="reveal grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="card-premium p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 mb-5">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-3">Our Mission</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              To make every real estate move in Cameroon simple, transparent, and safe. We verify listings, connect you with trusted agents and hosts, and give you the tools to make confident decisions — from your first viewing to your final signature.
            </p>
          </div>
          <div className="card-premium p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 mb-5">
              <Eye className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-3">Our Vision</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A Cameroon where finding a home, a plot of land, a place to stay, or a trusted mover takes minutes instead of months — and where every transaction is backed by verified information and real accountability.
            </p>
          </div>
        </div>
      </section>

      {/* Stats — dark bg */}
      <section className="section-dark">
        <div ref={statsRef} className="reveal relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-4xl font-semibold text-primary mb-1">{s.value}</p>
                <p className="text-xs sm:text-sm text-white/60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values — cream bg */}
      <section className="section-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div ref={valuesRef} className="reveal text-center mb-12">
            <p className="section-label mb-3">What We Stand For</p>
            <h2 className="text-3xl font-semibold">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger">
            {values.map((v) => (
              <div key={v.title} className="card-premium p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 mb-4">
                  <v.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-2">{v.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline — white bg */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div ref={timelineRef} className="reveal text-center mb-12">
          <p className="section-label mb-3">Our Journey</p>
          <h2 className="text-3xl font-semibold">How we got here</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger">
          {milestones.map((m) => (
            <div key={m.year} className="card-premium p-6">
              <p className="text-3xl font-semibold text-primary mb-3">{m.year}</p>
              <h3 className="font-semibold text-sm mb-2">{m.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team — silver bg */}
      <section className="section-silver">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div ref={teamRef} className="reveal text-center mb-12">
            <p className="section-label mb-3">The People Behind Haven</p>
            <h2 className="text-3xl font-semibold">Leadership Team</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 stagger">
            {team.map((member) => (
              <div key={member.name} className="card-premium p-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-foreground text-white text-lg font-semibold mb-3">
                  {member.initials}
                </div>
                <h3 className="font-semibold text-sm">{member.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — dark bg */}
      <section className="section-dark">
        <div ref={ctaRef} className="reveal relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <Users className="h-10 w-10 mx-auto mb-4 text-primary" />
          <h2 className="text-3xl font-semibold text-white mb-3">Join the Haven community</h2>
          <p className="text-sm text-white/60 max-w-xl mx-auto mb-6">
            Whether you are looking for a home, listing a property, or growing your moving business — Haven is built for you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground btn-glow">
              <Link to="/list"><MapPin className="mr-2 h-4 w-4" />List Your Property</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent hover:text-white">
              <Link to="/contact">Get in Touch</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
