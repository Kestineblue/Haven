import { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api'
import { MapPin, Hotel, Home, Building2, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  Douala:        { lat: 4.0561,  lng: 9.7085  },
  'Yaoundé':    { lat: 3.8667,  lng: 11.5167 },
  Kribi:         { lat: 2.9395,  lng: 9.9094  },
  Limbe:         { lat: 4.0211,  lng: 9.2009  },
  Bafoussam:     { lat: 5.4764,  lng: 10.4175 },
  'West Region': { lat: 5.4764,  lng: 10.4175 },
  Bamenda:       { lat: 5.9631,  lng: 10.1432 },
  Ngaoundéré:   { lat: 7.3236,  lng: 13.5839 },
  Garoua:        { lat: 9.3012,  lng: 13.3895 },
  Maroua:        { lat: 10.5956, lng: 14.3262 },
  Ebolowa:       { lat: 2.9000,  lng: 11.1500 },
  Bertoua:       { lat: 4.5853,  lng: 13.6836 },
  Kumba:         { lat: 4.6363,  lng: 9.4467  },
}
const DEFAULT_COORDS = { lat: 3.8667, lng: 11.5167 }

export function getCityCoords(city: string | null | undefined): { lat: number; lng: number } {
  if (!city) return DEFAULT_COORDS
  return CITY_COORDS[city] ?? DEFAULT_COORDS
}

const MAP_OPTIONS: google.maps.MapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  gestureHandling: 'cooperative',
  styles: [
    { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  ],
}

const PLACE_TYPES = [
  { type: 'lodging', label: 'Hotels', icon: Hotel, color: '#1B3EA2' },
  { type: 'real_estate_agency', label: 'Real Estate', icon: Building2, color: '#FFC107' },
  { type: 'housing', label: 'Housing', icon: Home, color: '#0097A7' },
] as const

interface NearbyPlace {
  id: string
  name: string
  position: { lat: number; lng: number }
  address?: string
  type: string
}

interface ListingMapProps {
  lat: number
  lng: number
  title?: string
  zoom?: number
  className?: string
  showNearby?: boolean
}

export function ListingMap({ lat, lng, title, zoom = 14, className, showNearby = false }: ListingMapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'haven-google-maps',
    googleMapsApiKey: MAPS_KEY ?? '',
    libraries: ['places'],
  })

  const center = useMemo(() => ({ lat, lng }), [lat, lng])
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([])
  const [searching, setSearching] = useState(false)
  const [activeType, setActiveType] = useState<string | null>(null)
  const serviceRef = useRef<google.maps.places.PlacesService | null>(null)

  const searchNearby = useCallback((type: string) => {
    if (!map || !serviceRef.current) return
    setSearching(true)
    setActiveType(type)
    setNearbyPlaces([])

    const request: google.maps.places.PlaceSearchRequest = {
      location: new google.maps.LatLng(center.lat, center.lng),
      radius: 5000,
      type: type as string,
    }

    serviceRef.current.nearbySearch(request, (results, status) => {
      setSearching(false)
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        const places: NearbyPlace[] = results.slice(0, 20).map((p) => ({
          id: p.place_id ?? `place-${Math.random().toString(36).slice(2)}`,
          name: p.name ?? 'Unknown',
          position: {
            lat: p.geometry?.location?.lat() ?? center.lat,
            lng: p.geometry?.location?.lng() ?? center.lng,
          },
          address: p.vicinity ?? undefined,
          type,
        }))
        setNearbyPlaces(places)
      } else {
        setNearbyPlaces([])
      }
    })
  }, [map, center])

  useEffect(() => {
    if (isLoaded && map && !serviceRef.current) {
      serviceRef.current = new google.maps.places.PlacesService(map)
    }
  }, [isLoaded, map])

  useEffect(() => {
    if (showNearby && isLoaded && map && serviceRef.current && !activeType) {
      searchNearby('lodging')
    }
  }, [showNearby, isLoaded, map, activeType, searchNearby])

  if (!MAPS_KEY) {
    return (
      <div className={cn('flex items-center justify-center bg-secondary/30 text-muted-foreground', className)}>
        <div className="text-center">
          <MapPin className="h-8 w-8 mx-auto mb-2 text-primary/50 animate-[float_4s_ease-in-out_infinite]" />
          <p className="text-xs">Add VITE_GOOGLE_MAPS_API_KEY to enable maps</p>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className={cn('flex items-center justify-center bg-secondary/30 text-muted-foreground', className)}>
        <div className="text-center">
          <MapPin className="h-8 w-8 mx-auto mb-2 text-destructive/50" />
          <p className="text-xs">Map could not be loaded</p>
        </div>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className={cn('flex items-center justify-center bg-secondary/30', className)}>
        <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className={cn('relative w-full h-full', className)}>
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={center}
        zoom={zoom}
        options={MAP_OPTIONS}
        onLoad={setMap}
      >
        <Marker position={center} title={title} />

        {nearbyPlaces.map((place) => {
          const placeType = PLACE_TYPES.find((t) => t.type === place.type)
          const color = placeType?.color ?? '#1B3EA2'
          return (
            <Marker
              key={place.id}
              position={place.position}
              title={place.name}
              icon={{
                path: google.maps.SymbolPath.CIRCLE,
                scale: 7,
                fillColor: color,
                fillOpacity: 0.9,
                strokeColor: '#FFFFFF',
                strokeWeight: 2,
              }}
            />
          )
        })}
      </GoogleMap>

      {showNearby && (
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5 max-w-[60%]">
          {PLACE_TYPES.map((pt) => (
            <button
              key={pt.type}
              onClick={() => searchNearby(pt.type)}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium shadow-sm transition-all duration-200',
                activeType === pt.type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white/90 text-foreground hover:bg-white'
              )}
            >
              <pt.icon className="h-3 w-3" />
              {pt.label}
            </button>
          ))}
          {searching && (
            <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs text-muted-foreground shadow-sm">
              <div className="h-3 w-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Searching…
            </div>
          )}
        </div>
      )}

      {showNearby && nearbyPlaces.length > 0 && (
        <div className="absolute bottom-3 left-3 right-3 z-10 max-h-32 overflow-y-auto rounded-lg bg-white/95 shadow-lg border border-border p-2">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-xs font-semibold text-foreground">
              {nearbyPlaces.length} places nearby
            </span>
            <button
              onClick={() => setNearbyPlaces([])}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <ul className="space-y-0.5">
            {nearbyPlaces.map((place) => {
              const pt = PLACE_TYPES.find((t) => t.type === place.type)
              const Icon = pt?.icon ?? MapPin
              return (
                <li key={place.id}>
                  <button
                    onClick={() => {
                      map?.panTo(place.position)
                      map?.setZoom(15)
                    }}
                    className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{place.name}</p>
                      {place.address && <p className="text-[10px] text-muted-foreground truncate">{place.address}</p>}
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
