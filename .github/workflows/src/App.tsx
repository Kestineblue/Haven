import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/hooks/useAuth'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import Home from '@/pages/Home'
import ListingsPage from '@/pages/ListingsPage'
import ListingDetail from '@/pages/ListingDetail'
import Dashboard from '@/pages/Dashboard'
import CreateListing from '@/pages/CreateListing'
import About from '@/pages/About'
import Careers from '@/pages/Careers'
import Press from '@/pages/Press'
import Contact from '@/pages/Contact'
import NotFound from '@/pages/NotFound'
import ErrorPage from '@/pages/ErrorPage'

const heroBgs = {
  buy: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80',
  rent: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=80',
  land: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80',
  stays: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1600&q=80',
  movers: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1600&q=80',
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-svh flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route
                path="/buy"
                element={
                  <ListingsPage
                    type="buy"
                    title="Buy a Property"
                    description="Discover homes, apartments, and villas for sale across Cameroon"
                    heroBg={heroBgs.buy}
                  />
                }
              />
              <Route
                path="/rent"
                element={
                  <ListingsPage
                    type="rent"
                    title="Rent a Property"
                    description="Short and long-term rentals in Douala, Yaoundé, and beyond"
                    heroBg={heroBgs.rent}
                  />
                }
              />
              <Route
                path="/land"
                element={
                  <ListingsPage
                    type="land"
                    title="Buy Land"
                    description="Prime plots, farming land, and development parcels across Cameroon"
                    heroBg={heroBgs.land}
                  />
                }
              />
              <Route
                path="/stays"
                element={
                  <ListingsPage
                    type="stay"
                    title="Book a Stay"
                    description="Hotels, guesthouses, and serviced apartments for every budget"
                    heroBg={heroBgs.stays}
                  />
                }
              />
              <Route
                path="/movers"
                element={
                  <ListingsPage
                    type="mover"
                    title="Find Movers"
                    description="Trusted moving companies and professional relocation services"
                    heroBg={heroBgs.movers}
                  />
                }
              />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/list" element={<CreateListing />} />
              <Route path="/about" element={<About />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/press" element={<Press />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/error" element={<ErrorPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}
