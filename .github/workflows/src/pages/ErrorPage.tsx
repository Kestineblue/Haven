import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, Home, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Obstacle {
  id: number
  x: number
  width: number
  height: number
}

const GROUND_Y = 72
const DINO_X = 60
const DINO_W = 40
const DINO_H = 48
const JUMP_HEIGHT = 90
const JUMP_DURATION = 500
const OBSTACLE_SPEED = 4
const SPAWN_INTERVAL = 2000

interface ErrorPageProps {
  title?: string
  message?: string
  retry?: () => void
}

export default function ErrorPage({
  title = 'Connection lost',
  message = "Looks like you're offline or something went wrong. Check your connection and try again.",
  retry,
}: ErrorPageProps) {
  const navigate = useNavigate()
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [dinoY, setDinoY] = useState(0)
  const [obstacles, setObstacles] = useState<Obstacle[]>([])
  const [clouds, setClouds] = useState([{ id: 1, x: 600, y: 20 }, { id: 2, x: 900, y: 35 }])
  const [hiScore, setHiScore] = useState(() => Number(localStorage.getItem('haven-dino-hi') || 0))

  const nextId = useRef(1)
  const jumpRef = useRef(false)
  const animRef = useRef<number | null>(null)
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const scoreRef = useRef(0)
  const obstaclesRef = useRef<Obstacle[]>([])
  const dinoYRef = useRef(0)
  const playingRef = useRef(false)
  const hiScoreRef = useRef(hiScore)
  hiScoreRef.current = hiScore

  const jump = useCallback(() => {
    if (!playingRef.current || jumpRef.current) return
    jumpRef.current = true
    const start = Date.now()
    const animate = () => {
      const t = Math.min((Date.now() - start) / JUMP_DURATION, 1)
      const y = JUMP_HEIGHT * Math.sin(t * Math.PI)
      dinoYRef.current = y
      setDinoY(y)
      if (t < 1) {
        requestAnimationFrame(animate)
      } else {
        dinoYRef.current = 0
        setDinoY(0)
        jumpRef.current = false
      }
    }
    requestAnimationFrame(animate)
  }, [])

  const endGame = useCallback(() => {
    playingRef.current = false
    setPlaying(false)
    setGameOver(true)
    if (animRef.current) cancelAnimationFrame(animRef.current)
    if (spawnRef.current) clearInterval(spawnRef.current)
    const hi = Math.max(scoreRef.current, hiScoreRef.current)
    setHiScore(hi)
    localStorage.setItem('haven-dino-hi', String(hi))
  }, [])

  const startGame = useCallback(() => {
    setScore(0)
    scoreRef.current = 0
    setGameOver(false)
    setObstacles([])
    obstaclesRef.current = []
    nextId.current = 1
    setDinoY(0)
    dinoYRef.current = 0
    jumpRef.current = false
    setPlaying(true)
    playingRef.current = true
  }, [])

  useEffect(() => {
    if (!playing) return
    spawnRef.current = setInterval(() => {
      const h = 30 + Math.random() * 30
      const obs: Obstacle = { id: nextId.current++, x: 760, width: 20 + Math.random() * 15, height: h }
      obstaclesRef.current = [...obstaclesRef.current, obs]
      setObstacles([...obstaclesRef.current])
    }, SPAWN_INTERVAL)
    return () => { if (spawnRef.current) clearInterval(spawnRef.current) }
  }, [playing])

  useEffect(() => {
    if (!playing) return
    let last = Date.now()

    const tick = () => {
      const now = Date.now()
      const dt = now - last
      last = now
      scoreRef.current += Math.round(dt / 100)
      setScore(scoreRef.current)

      obstaclesRef.current = obstaclesRef.current
        .map(o => ({ ...o, x: o.x - OBSTACLE_SPEED * (dt / 16) }))
        .filter(o => o.x + o.width > 0)
      setObstacles([...obstaclesRef.current])

      setClouds(prev =>
        prev.map(c => {
          const newX = c.x - 1 * (dt / 16)
          return { ...c, x: newX < -100 ? 760 + Math.random() * 200 : newX }
        })
      )

      const dinoLeft = DINO_X
      const dinoRight = DINO_X + DINO_W - 4
      const dinoBottom = GROUND_Y
      const dinoTop = GROUND_Y - DINO_H - dinoYRef.current + 4

      for (const obs of obstaclesRef.current) {
        if (
          dinoRight > obs.x + 4 &&
          dinoLeft < obs.x + obs.width - 4 &&
          dinoBottom > GROUND_Y - obs.height &&
          dinoTop < GROUND_Y
        ) {
          endGame()
          return
        }
      }

      animRef.current = requestAnimationFrame(tick)
    }

    animRef.current = requestAnimationFrame(tick)
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [playing, endGame])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault()
        if (gameOver || !playing) startGame()
        else jump()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [playing, gameOver, jump, startGame])

  const handleTap = () => {
    if (gameOver || !playing) startGame()
    else jump()
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      {/* Status header */}
      <div className="flex items-center gap-2 mb-2">
        <WifiOff className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">
          {title}
        </span>
      </div>

      {/* Scoreboard */}
      <div className="flex gap-8 mb-3 text-xs font-mono text-muted-foreground select-none">
        <span>HI {String(hiScore).padStart(5, '0')}</span>
        <span style={{ color: 'var(--primary)' }}>{String(score).padStart(5, '0')}</span>
      </div>

      {/* Game canvas */}
      <div
        className="relative cursor-pointer select-none w-full"
        style={{ maxWidth: 760 }}
        onClick={handleTap}
        role="button"
        tabIndex={0}
        aria-label="Dino game — click or press space to play"
        onKeyDown={(e) => { if (e.code === 'Space') { e.preventDefault(); handleTap() } }}
      >
        <svg
          viewBox="0 0 760 110"
          className="w-full rounded-xl"
          style={{
            border: '1px solid var(--border)',
            background: 'var(--background)',
          }}
        >
          {/* Clouds */}
          {clouds.map(c => (
            <g key={c.id} transform={`translate(${c.x}, ${c.y})`} opacity="0.35">
              <ellipse cx="15" cy="8" rx="15" ry="8" fill="var(--border)" />
              <ellipse cx="30" cy="5" rx="20" ry="10" fill="var(--border)" />
              <ellipse cx="47" cy="8" rx="13" ry="7" fill="var(--border)" />
            </g>
          ))}

          {/* Ground */}
          <line x1="0" y1={GROUND_Y + 2} x2="760" y2={GROUND_Y + 2} stroke="var(--border)" strokeWidth="2" />
          {[40, 130, 250, 370, 490, 610, 700].map(x => (
            <circle key={x} cx={x} cy={GROUND_Y + 8} r="1.5" fill="var(--border)" />
          ))}

          {/* Dino */}
          <g transform={`translate(${DINO_X}, ${GROUND_Y - DINO_H - dinoY})`}>
            {/* Body */}
            <rect x="8" y="10" width="24" height="28" rx="4" fill="var(--foreground)" />
            {/* Head */}
            <rect x="16" y="0" width="22" height="18" rx="3" fill="var(--foreground)" />
            {/* Eye */}
            <circle cx="33" cy="7" r="2.5" fill="white" />
            <circle cx="34" cy="7" r="1.3" fill="var(--primary)" />
            {/* Nostril */}
            <circle cx="38" cy="12" r="1" fill="var(--foreground)" opacity="0.5" />
            {/* Tail */}
            <polygon points="8,28 0,36 8,36" fill="var(--foreground)" />
            {/* Legs — alternate when playing */}
            <rect
              x="12" y="38" width="7" height="10" rx="2"
              fill="var(--foreground)"
              style={{ transform: playing && !jumpRef.current ? `rotate(-15deg)` : 'none', transformOrigin: '15px 38px' }}
            />
            <rect
              x="21" y="38" width="7" height="10" rx="2"
              fill="var(--foreground)"
              style={{ transform: playing && !jumpRef.current ? `rotate(15deg)` : 'none', transformOrigin: '25px 38px' }}
            />
          </g>

          {/* Obstacles (cacti) */}
          {obstacles.map(obs => (
            <g key={obs.id} transform={`translate(${obs.x}, ${GROUND_Y - obs.height})`}>
              <rect x="6" y="0" width="8" height={obs.height} rx="3" fill="var(--foreground)" />
              {obs.height > 38 && (
                <>
                  <rect x="0" y="8" width="6" height="4" rx="2" fill="var(--foreground)" />
                  <rect x="14" y="14" width="6" height="4" rx="2" fill="var(--foreground)" />
                  <rect x="-2" y="4" width="4" height="9" rx="2" fill="var(--foreground)" />
                  <rect x="18" y="10" width="4" height="9" rx="2" fill="var(--foreground)" />
                </>
              )}
            </g>
          ))}

          {/* Overlay text */}
          {!playing && !gameOver && (
            <text x="380" y="52" textAnchor="middle" fontSize="11" fill="var(--muted-foreground)" fontFamily="monospace">
              PRESS SPACE / TAP TO START
            </text>
          )}
          {gameOver && (
            <>
              <text x="380" y="44" textAnchor="middle" fontSize="12" fontWeight="bold" fill="var(--foreground)" fontFamily="monospace">
                GAME OVER
              </text>
              <text x="380" y="60" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)" fontFamily="monospace">
                TAP OR PRESS SPACE TO RESTART
              </text>
            </>
          )}
        </svg>
      </div>

      {/* Message */}
      <p className="text-muted-foreground text-sm text-center max-w-md mt-6 mb-6 leading-relaxed">
        {message}
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={retry ?? (() => window.location.reload())}
          className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate('/')}
          className="gap-2 border-border text-foreground hover:bg-accent"
        >
          <Home className="h-4 w-4" />
          Go Home
        </Button>
      </div>
    </div>
  )
}
