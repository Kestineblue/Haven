import { Newspaper, Download, Mail, ExternalLink, Mic, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { useReveal } from '@/hooks/useReveal'

const releases = [
  { date: 'June 2026', title: 'Haven expands nationwide to 13+ cities across Cameroon', summary: 'The all-in-one real estate platform now covers every major region, connecting buyers, renters, and movers with verified agents.' },
  { date: 'March 2026', title: 'Haven launches Stays module for hotels and guesthouses', summary: 'Travelers can now book vetted accommodations alongside their existing property search, all in one app.' },
  { date: 'December 2025', title: 'Haven raises seed round to simplify Cameroonian real estate', summary: 'Funding will expand the verification network and grow the engineering and partnerships teams.' },
]

const coverage = [
  { outlet: 'TechCabal', title: 'How Haven is bringing trust to Cameroon\'s real estate market', url: '#' },
  { outlet: 'Jeune Afrique', title: 'La prop-tech camerounaise qui veut réunir tout sur une plateforme', url: '#' },
  { outlet: 'Business in Cameroon', title: 'Haven launches all-in-one property platform in Douala', url: '#' },
]

const assets = [
  { icon: FileText, name: 'Brand Guidelines', size: 'PDF · 2.4 MB' },
  { icon: Newspaper, name: 'Press Kit & Logos', size: 'ZIP · 8.1 MB' },
  { icon: Mic, name: 'Founder Bios & Headshots', size: 'ZIP · 3.7 MB' },
]

export default function Press() {
  const releasesRef = useReveal<HTMLDivElement>()
  const coverageRef = useReveal<HTMLDivElement>()
  const assetsRef = useReveal<HTMLDivElement>()
  const ctaRef = useReveal<HTMLDivElement>()

  return (
    <div className="animate-[fade-in_0.4s_ease-out]">
      {/* Hero — dark bg with custom image */}
      <section className="relative min-h-[420px] flex items-center overflow-hidden bg-haven-dark">
        <div className="absolute inset-0 z-0">
          <img src="/press-media.webp" alt="Press" className="w-full h-full object-cover scale-105" />
          <div className="absolute inset-0 hero-overlay" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="section-label-light mb-4 animate-[fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">Press & Media</p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-tight mb-5 animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]">
            Haven in the news
          </h1>
          <p className="text-white/70 text-base max-w-2xl mx-auto animate-[fade-up_0.6s_cubic-bezier(0.22,1,0.36,1)_0.16s_both]">
            Resources for journalists, partners, and anyone covering the Cameroonian proptech space.
          </p>
        </div>
      </section>

      {/* Press releases — white bg */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div ref={releasesRef} className="reveal text-center mb-12">
          <p className="section-label mb-3">Latest News</p>
          <h2 className="text-3xl font-semibold">Press Releases</h2>
        </div>
        <div className="space-y-4 max-w-3xl mx-auto stagger">
          {releases.map((r) => (
            <div key={r.title} className="card-premium p-6">
              <p className="text-xs text-primary font-medium mb-2">{r.date}</p>
              <h3 className="font-semibold text-base mb-2">{r.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{r.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Media coverage — cream bg */}
      <section className="section-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div ref={coverageRef} className="reveal text-center mb-12">
            <p className="section-label mb-3">In The Media</p>
            <h2 className="text-3xl font-semibold">Media Coverage</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 stagger">
            {coverage.map((c) => (
              <a
                key={c.title}
                href={c.url}
                className="card-premium p-5 group"
              >
                <p className="text-xs text-primary font-medium mb-2">{c.outlet}</p>
                <h3 className="font-semibold text-sm mb-3 group-hover:text-primary transition-colors">{c.title}</h3>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  Read article <ExternalLink className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Press kit — silver bg */}
      <section className="section-silver">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div ref={assetsRef} className="reveal text-center mb-12">
            <p className="section-label mb-3">Download</p>
            <h2 className="text-3xl font-semibold">Press Kit</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto stagger">
            {assets.map((a) => (
              <div key={a.name} className="card-premium p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 mb-3">
                  <a.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1">{a.name}</h3>
                <p className="text-xs text-muted-foreground mb-3">{a.size}</p>
                <Button size="sm" variant="outline" className="w-full gap-2 hover:border-primary hover:text-primary">
                  <Download className="h-3.5 w-3.5" />Download
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — dark bg */}
      <section className="section-dark">
        <div ref={ctaRef} className="reveal relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <Mail className="h-10 w-10 mx-auto mb-4 text-primary" />
          <h2 className="text-3xl font-semibold text-white mb-3">Press inquiries</h2>
          <p className="text-sm text-white/60 max-w-xl mx-auto mb-6">
            For interviews, statements, or media assets, reach out to our communications team.
          </p>
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground btn-glow">
            <Link to="/contact">Contact Press Team</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
