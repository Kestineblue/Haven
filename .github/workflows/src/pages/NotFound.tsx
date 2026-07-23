import { useNavigate } from 'react-router-dom'
import { Home, Search, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
      {/* Illustration */}
      <div className="relative mb-8 select-none">
        {/* Giant 404 */}
        <p
          className="text-[10rem] sm:text-[14rem] font-extrabold leading-none tracking-tighter"
          style={{
            fontFamily: 'var(--font-fraunces)',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--foreground) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          404
        </p>

        {/* Floating house SVG */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 120 100"
            className="w-24 h-20 sm:w-32 sm:h-28 opacity-10"
            fill="currentColor"
            style={{ color: 'var(--foreground)' }}
          >
            <polygon points="60,10 10,55 20,55 20,90 50,90 50,65 70,65 70,90 100,90 100,55 110,55" />
            <rect x="45" y="30" width="30" height="25" rx="2" fill="white" opacity="0.8" />
          </svg>
        </div>
      </div>

      {/* Text */}
      <h1
        className="text-2xl sm:text-3xl font-semibold mb-3"
        style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--foreground)' }}
      >
        This page doesn't exist
      </h1>
      <p className="text-muted-foreground max-w-md mb-8 text-sm leading-relaxed">
        The listing or page you're looking for may have been removed, sold, or the link might be incorrect. Don't worry — there are plenty of other properties waiting for you.
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={() => navigate('/')}
          className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate(-1)}
          className="gap-2 border-border text-foreground hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate('/buy')}
          className="gap-2 border-border text-foreground hover:bg-accent"
        >
          <Search className="h-4 w-4" />
          Browse Listings
        </Button>
      </div>

      {/* Decorative dots */}
      <div className="mt-16 flex gap-2" aria-hidden="true">
        {[...Array(5)].map((_, i) => (
          <span
            key={i}
            className="block rounded-full"
            style={{
              width: i === 2 ? '10px' : '6px',
              height: i === 2 ? '10px' : '6px',
              backgroundColor: i === 2 ? 'var(--primary)' : 'var(--border)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
