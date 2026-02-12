import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

type Activity = {
  id: string
  name: string
  color: string
  isMystery?: boolean
  isEmpty?: boolean
}

const initialActivities: Activity[] = [
  { id: 'a1', name: '60 secs appreciation speech', color: '#FF6B6B' },
  { id: 'a2', name: 'Highlight your best team moment, appreciating team members', color: '#4ECDC4' },
  { id: 'a3', name: "Call out someone whose growth you've noticed", color: '#45B7D1' },
  { id: 'a4', name: 'Hug your work bestie', color: '#FFA07A' },
  { id: 'a5', name: 'Buy lunch for your favourite colleague', color: '#98D8C8' },
  { id: 'a6', name: 'Encourage someone currently handling a heavy workload', color: '#F7DC6F' },
  { id: 'a7', name: 'Recognise someone who stays calm in situations', color: '#BB8FCE' },
  { id: 'a8', name: 'Appreciate someone who rescued your timeline', color: '#85C1E2' },
  { id: 'a9', name: 'Name someone who connects people across the team', color: '#FF9999' },
  { id: 'a10', name: 'Sing a love song', color: '#FF69B4' },
  { id: 'm1', name: 'Mystery Gift', color: '#C39BD3', isMystery: true },
  { id: 'm2', name: 'Mystery Gift', color: '#C39BD3', isMystery: true },
  { id: 'tr1', name: 'Try Again', color: '#FFD700', isEmpty: true },
  { id: 'tr2', name: 'Try Again', color: '#FFD700', isEmpty: true },
]

const shuffleActivities = (items: Activity[]) => {
  const array = [...items]
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

function App() {
  const shuffledActivities = useMemo(() => shuffleActivities(initialActivities), [])
  const wheelSectionRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)
  const rotationRef = useRef(0)
  const targetRotationRef = useRef(0)
  const spinStartRef = useRef<number | null>(null)
  const spinPoolRef = useRef<Activity[]>(shuffledActivities)

  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [activityPool, setActivityPool] = useState<Activity[]>(shuffledActivities)
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set())

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 28 }).map((_, index) => {
      const left = Math.random() * 100
      const delay = Math.random() * 300
      const duration = 2200 + Math.random() * 800
      const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#F7DC6F', '#BB8FCE', '#85C1E2']
      return {
        id: index,
        left,
        delay,
        duration,
        color: colors[index % colors.length],
      }
    })
  }, [])

  const drawWheel = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, currentRotation: number) => {
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = Math.min(centerX, centerY) - 10

    ctx.fillStyle = '#0f0b10'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    if (activityPool.length > 0) {
      const segmentAngle = (Math.PI * 2) / activityPool.length

      activityPool.forEach((activity, index) => {
        const startAngle = index * segmentAngle + (currentRotation * Math.PI) / 180
        const endAngle = startAngle + segmentAngle

        ctx.fillStyle = activity.color
        ctx.strokeStyle = '#0f0b10'
        ctx.lineWidth = 2

        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.arc(centerX, centerY, radius, startAngle, endAngle)
        ctx.lineTo(centerX, centerY)
        ctx.fill()
        ctx.stroke()

        ctx.save()
        ctx.translate(centerX, centerY)
        ctx.rotate(startAngle + segmentAngle / 2)
        ctx.textAlign = 'right'
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 14px system-ui'
        ctx.shadowColor = 'rgba(0,0,0,0.55)'
        ctx.shadowBlur = 4

        const isRevealed = revealedIds.has(activity.id)
        let displayIcon = ''
        let displayText = ''

        if (activity.isMystery && !isRevealed) {
          displayIcon = '🎁'
          displayText = ''
        } else if (activity.isEmpty) {
          displayIcon = '🔄'
          displayText = ''
        } else if (!isRevealed) {
          // Use different icons for concealed activities based on index
          const icons = ['💬', '⭐', '🤝', '🍽️', '💪', '🧘', '🛡️', '🤲', '🌉']
          displayIcon = icons[index % icons.length]
          displayText = ''
        } else {
          displayIcon = ''
          displayText = activity.name
        }

        const textX = radius - 20
        const textY = 5

        if (displayIcon && !displayText) {
          ctx.font = 'bold 34px system-ui'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(displayIcon, radius * 0.6, 0)
        } else if (displayText) {
          if (displayText.length > 12) {
            const words = displayText.split(' ')
            words.forEach((word, i) => {
              ctx.fillText(word, textX, textY + i * 15)
            })
          } else {
            ctx.fillText(displayText, textX, textY)
          }
        }

        ctx.restore()
      })
    }

    ctx.fillStyle = '#1b1016'
    ctx.beginPath()
    ctx.arc(centerX, centerY, 22, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(centerX, centerY, 16, 0, Math.PI * 2)
    ctx.fill()

    const heartX = centerX
    const heartY = 28
    const heartSize = 14
    ctx.save()
    ctx.fillStyle = 'red'
    ctx.shadowColor = 'rgba(0,0,0,0.4)'
    ctx.shadowBlur = 6
    ctx.beginPath()
    ctx.moveTo(heartX, heartY + heartSize / 2)
    ctx.bezierCurveTo(
      heartX + heartSize,
      heartY - heartSize / 2,
      heartX + heartSize * 1.2,
      heartY + heartSize,
      heartX,
      heartY + heartSize * 1.6,
    )
    ctx.bezierCurveTo(
      heartX - heartSize * 1.2,
      heartY + heartSize,
      heartX - heartSize,
      heartY - heartSize / 2,
      heartX,
      heartY + heartSize / 2,
    )
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  const getSelectedIndex = (rotationDeg: number, count: number) => {
    const segmentAngle = 360 / count
    const pointerAngle = -90
    const normalized = ((pointerAngle - rotationDeg - segmentAngle / 2) % 360 + 360) % 360
    return Math.round(normalized / segmentAngle) % count
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawWheel(ctx, canvas, rotation)
  }, [rotation, activityPool])

  useEffect(() => {
    if (!isSpinning) return

    const duration = 2600
    const startRotation = rotationRef.current
    const targetRotation = targetRotationRef.current

    const animate = (timestamp: number) => {
      if (spinStartRef.current === null) {
        spinStartRef.current = timestamp
      }
      const elapsed = timestamp - spinStartRef.current
      const progress = Math.min(elapsed / duration, 1)
      const easeOut = 1 - Math.pow(1 - progress, 3)
      const nextRotation = startRotation + (targetRotation - startRotation) * easeOut

      rotationRef.current = nextRotation
      setRotation(nextRotation)

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        rotationRef.current = targetRotation
        setRotation(targetRotation)
        setIsSpinning(false)
        const spinPool = spinPoolRef.current
        const selectedIndex = getSelectedIndex(targetRotation, spinPool.length)
        const selected = spinPool[selectedIndex]
        if (selected) {
          setSelectedActivity(selected)
          if (selected.isMystery) {
            setRevealedIds((prev) => new Set(prev).add(selected.id))
          }
          setActivityPool((prev) => prev.filter((item) => item.id !== selected.id))
        }
        setShowModal(true)
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 6000)
      }
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
    }, [isSpinning])

  const handleSpin = () => {
    if (isSpinning || activityPool.length === 0) return
    const randomIndex = Math.floor(Math.random() * activityPool.length)
    setShowModal(false)
    spinStartRef.current = null

    spinPoolRef.current = activityPool
    const segmentAngle = 360 / activityPool.length
    const targetAngle = randomIndex * segmentAngle + segmentAngle / 2
    const pointerAngle = -90
    const extraSpins = 5 * 360 + Math.random() * 360

    targetRotationRef.current =
      rotationRef.current + extraSpins + (pointerAngle - targetAngle)

    setIsSpinning(true)
  }

  const handleGoToWheel = () => {
    wheelSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="app">
      <section className="landing">
        <div className="landing-content">
          <img src="/LIC.gif" alt="Landing animation" className="landing-gif" />
          <button className="primary-button" onClick={handleGoToWheel}>
            Go to the Wheel
          </button>
        </div>
      </section>

      <section className="wheel-section" ref={wheelSectionRef}>
     

        <div className="wheel-layout">
          <div className="wheel-card">
            <div className="wheel-canvas-wrap">
              <canvas ref={canvasRef} width={620} height={620} />
              <button className="wheel-center-button" onClick={handleSpin} disabled={isSpinning}>
                {isSpinning ? 'Spinning...' : 'Spin'}
              </button>
            </div>
          </div>

        </div>
      </section>

      {showModal && selectedActivity && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            {showConfetti && (
              <div className="confetti-layer">
                {confettiPieces.map((piece) => (
                  <span
                    key={piece.id}
                    className="confetti-piece"
                    style={{
                      left: `${piece.left}%`,
                      backgroundColor: piece.color,
                      ['--confetti-delay' as string]: `${piece.delay}ms`,
                      ['--confetti-duration' as string]: `${piece.duration + 2200}ms`,
                    }}
                  />
                ))}
              </div>
            )}
            <h3>🎉 You picked:</h3>
            {selectedActivity.isMystery ? (
              <p className="result">Mystery Gift Unlocked! 🎁</p>
            ) : selectedActivity.isEmpty ? (
              <p className="result">Try Again! 🔄</p>
            ) : (
              <p className="result">{selectedActivity.name}</p>
            )}
            <p className="muted">Ready to give it a try?</p>
            <button className="primary-button" onClick={handleSpin}>
              {activityPool.length > 0 ? 'Spin Again' : 'All Done! 🎉'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
