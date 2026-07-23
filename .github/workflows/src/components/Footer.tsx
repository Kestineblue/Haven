import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail } from 'lucide-react'

const modules = ['Buy', 'Rent', 'Land', 'Stays', 'Movers']
const company = ['About Haven', 'Careers', 'Press', 'Contact']

export function Footer() {
  return (
    <footer className="bg-foreground text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary transition-transform duration-300 group-hover:scale-105">
                <MapPin className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">Haven</span>
            </Link>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              One home for every move you make.
            </p>
          </div>

          {/* Modules */}
          <div>
            <h4 className="font-medium mb-3 text-xs uppercase tracking-wide text-white/40">Explore</h4>
            <ul className="space-y-2">
              {modules.map((item) => (
                <li key={item}>
                  <Link to={`/${item.toLowerCase()}`} className="text-sm text-white/70 hover:text-primary transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-medium mb-3 text-xs uppercase tracking-wide text-white/40">Company</h4>
            <ul className="space-y-2">
              {company.map((item) => {
                const slug = item === 'About Haven' ? 'about' : item.toLowerCase()
                return (
                  <li key={item}>
                    <Link to={`/${slug}`} className="text-sm text-white/70 hover:text-primary transition-colors">{item}</Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-medium mb-3 text-xs uppercase tracking-wide text-white/40">Contact</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-sm text-white/70">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                Douala, Cameroon
              </li>
              <li className="flex items-center gap-2 text-sm text-white/70">
                <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
                +237 6XX XXX XXX
              </li>
              <li className="flex items-center gap-2 text-sm text-white/70">
                <Mail className="h-3.5 w-3.5 shrink-0 text-primary" />
                hello@haven.cm
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/40">© {new Date().getFullYear()} Haven. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/contact" className="text-xs text-white/40 hover:text-white/70 transition-colors">Privacy</Link>
            <Link to="/contact" className="text-xs text-white/40 hover:text-white/70 transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
