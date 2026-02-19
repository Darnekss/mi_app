import React, { useEffect, useState, useRef } from 'react'
import '../styles/MiCuidado.css'

function ParticleBg() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let w = canvas.width = canvas.clientWidth
    let h = canvas.height = canvas.clientHeight
    const particles = Array.from({ length: Math.max(20, Math.floor((w*h)/50000)) }).map(() => ({
      x: Math.random()*w,
      y: Math.random()*h,
      vx: (Math.random()-0.5)*0.2,
      vy: (Math.random()-0.5)*0.2,
      r: 1 + Math.random()*2,
      alpha: 0.15 + Math.random()*0.15
    }))
    let raf = null
    function resize(){ w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight }
    window.addEventListener('resize', resize)
    function draw(){
      ctx.clearRect(0,0,w,h)
      for (const p of particles){
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = w
        if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h
        if (p.y > h) p.y = 0
        ctx.beginPath()
        ctx.fillStyle = `rgba(6,182,212,${p.alpha})`
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="particles-canvas" />
}

function formatTime(s) {
  const mm = Math.floor(s / 60).toString().padStart(2, '0')
  const ss = Math.floor(s % 60).toString().padStart(2, '0')
  return `${mm}:${ss}`
}

function LiveClock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])
  const h = time.getHours().toString().padStart(2, '0')
  const m = time.getMinutes().toString().padStart(2, '0')
  const s = time.getSeconds().toString().padStart(2, '0')
  return <div className="live-clock">⏰ {h}:{m}:{s}</div>
}

const CATEGORIES = {
  'Rutina': { color: '#f59e0b', icon: '🌅' },
  'Lectura': { color: '#3b82f6', icon: '📚' },
  'Trabajo': { color: '#ef4444', icon: '💼' }
}

const RECOMMENDED_BOOKS = [
  'Hábitos Atómicos - James Clear',
  'El Poder del Hábito - Charles Duhigg',
  'Mindfulness para Principiantes - Jon Kabat-Zinn',
  'Los 7 Hábitos de la Gente Altamente Efectiva - Stephen Covey',
  'Pensar Rápido, Pensar Lento - Daniel Kahneman',
  'El Millonario Automático - David Bach',
  'Crecimiento Exponencial - Shawn Achor'
]

export default function MiCuidado() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [minutes, setMinutes] = useState(1)
  const [category, setCategory] = useState('Rutina')
  const tickRef = useRef(null)
  const audioCtxRef = useRef(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('mi-cuidado-tasks')
      if (raw) setTasks(JSON.parse(raw))
    } catch (e) { console.error(e) }
  }, [])

  // Auto-create morning routine at 5:45 AM daily
  useEffect(() => {
    const today = new Date().toLocaleDateString()
    const lastInitDay = localStorage.getItem('last-morning-init')
    const checkAndCreate = () => {
      const now = new Date()
      if (now.getHours() === 5 && now.getMinutes() >= 45 && lastInitDay !== today) {
        createMorningRoutine()
        localStorage.setItem('last-morning-init', today)
      }
    }
    checkAndCreate()
    const timer = setInterval(checkAndCreate, 60000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    try { localStorage.setItem('mi-cuidado-tasks', JSON.stringify(tasks)) } catch (e) {}
  }, [tasks])

  useEffect(() => {
    if (tickRef.current) return
    tickRef.current = setInterval(() => {
      const now = Date.now()
      setTasks(prev => prev.map(t => {
        if (!t.running || !t.startedAt) return t
        const endAt = t.startedAt + t.duration * 1000
        const remaining = Math.max(0, Math.round((endAt - now) / 1000))
        const next = { ...t, remaining }
        if (remaining === 0) {
          try { playBeep() } catch(e){}
          next.running = false
          next.completedAt = new Date().toISOString()
          next.startedAt = null
        }
        return next
      }))
    }, 500)
    return () => clearInterval(tickRef.current)
  }, [])

  function playBeep() {
    try {
      const ctx = audioCtxRef.current || new (window.AudioContext || window.webkitAudioContext)()
      audioCtxRef.current = ctx
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = 880
      g.gain.value = 0.1
      o.connect(g)
      g.connect(ctx.destination)
      o.start()
      setTimeout(() => { o.stop() }, 600)
    } catch (e) { console.warn('beep', e) }
  }

  function createMorningRoutine() {
    const morningTasks = [
      { id: Date.now(), title: '🌅 Levantarse (5:45 AM)', category: 'Rutina', duration: 300, remaining: 300, running: false, startedAt: null, completedAt: null, isMandatory: true },
      { id: Date.now()+1, title: '💧 Tomar vaso de agua', category: 'Rutina', duration: 300, remaining: 300, running: false, startedAt: null, completedAt: null, isMandatory: true },
      { id: Date.now()+2, title: '🪥 Lavarse la boca', category: 'Rutina', duration: 300, remaining: 300, running: false, startedAt: null, completedAt: null, isMandatory: true },
      { id: Date.now()+3, title: '🚿 Bañarse', category: 'Rutina', duration: 900, remaining: 900, running: false, startedAt: null, completedAt: null, isMandatory: true },
      { id: Date.now()+4, title: '📚 Leer 15 minutos', category: 'Lectura', duration: 900, remaining: 900, running: false, startedAt: null, completedAt: null, isMandatory: true, book: RECOMMENDED_BOOKS[Math.floor(Math.random()*RECOMMENDED_BOOKS.length)] },
      { id: Date.now()+5, title: '🍳 Preparar/desayunar', category: 'Rutina', duration: 900, remaining: 900, running: false, startedAt: null, completedAt: null, isMandatory: true },
      { id: Date.now()+6, title: '💼 Ir a trabajar (antes 6:30 AM)', category: 'Trabajo', duration: 600, remaining: 600, running: false, startedAt: null, completedAt: null, isMandatory: true }
    ]
    setTasks(prev => {
      const existingMandatory = prev.filter(t => t.isMandatory)
      if (existingMandatory.length === 0) {
        return [...morningTasks, ...prev]
      }
      return prev
    })
  }

  function addTask(e) {
    e && e.preventDefault()
    if (!title.trim()) return alert('Pon un nombre para el objetivo')
    const secs = Math.max(1, Math.floor(Number(minutes) * 60))
    const t = { id: Date.now(), title: title.trim(), category: category, duration: secs, remaining: secs, running: false, startedAt: null, completedAt: null, isMandatory: false }
    setTasks(prev => [t, ...prev])
    setTitle('')
    setMinutes(1)
  }

  function toggleRunning(id) {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t
      if (!t.running) {
        const now = Date.now()
        const elapsed = t.duration - (t.remaining || t.duration)
        return { ...t, running: true, startedAt: now - elapsed * 1000 }
      } else {
        const now = Date.now()
        const endAt = (t.startedAt || now) + t.duration * 1000
        const remaining = Math.max(0, Math.round((endAt - now) / 1000))
        return { ...t, running: false, remaining, startedAt: null }
      }
    }))
  }

  function resetTask(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, remaining: t.duration, running: false, startedAt: null, completedAt: null } : t))
  }

  function markCompleted(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completedAt: new Date().toISOString(), remaining: 0, running: false } : t))
  }

  function removeTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const stats = {
    total: tasks.filter(t => t.isMandatory).length,
    completed: tasks.filter(t => t.isMandatory && t.completedAt).length,
    active: tasks.filter(t => t.running).length
  }

  const Ring = ({ progress = 0, size = 88, stroke = 8, running = false, children, color = '#06b6d4' }) => {
    const radius = (size - stroke) / 2
    const c = 2 * Math.PI * radius
    const dash = Math.max(0, Math.min(1, progress)) * c
    return (
      <div className={`ring ${running ? 'running' : ''}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size/2} cy={size/2} r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} fill="none" />
          <circle cx={size/2} cy={size/2} r={radius} stroke={color} strokeWidth={stroke} fill="none"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${c - dash}`}
            transform={`rotate(-90 ${size/2} ${size/2})`} />
        </svg>
        <div className="ring-center">{children}</div>
      </div>
    )
  }

  return (
    <div className="micuidado-page">
      <ParticleBg />
      
      <header className="gym-header">
        <div className="header-top">
          <div>
            <h1>🏆 Mi Cuidado Personal</h1>
            <p className="sub">Rutina diaria sincronizada</p>
          </div>
          <div className="header-actions">
            <LiveClock />
            <div className="daily-progress">
              <div className="progress-ring-small">
                <CircleProgress value={stats.completed} max={Math.max(1, stats.total)} size={60} color="#06b6d4" />
              </div>
              <div className="progress-text">
                <div className="progress-val">{stats.completed}/{stats.total}</div>
                <div className="progress-label">Diarios</div>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={addTask} className="quick-add">
          <input placeholder="Nuevo objetivo..." value={title} onChange={e => setTitle(e.target.value)} />
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option>Rutina</option>
            <option>Lectura</option>
            <option>Trabajo</option>
          </select>
          <input type="number" min="1" max="120" placeholder="min" value={minutes} onChange={e => setMinutes(e.target.value)} style={{width:'60px'}} />
          <button className="btn-add" type="submit">+</button>
        </form>
      </header>

      <section className="gym-content">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎯</div>
            <p>Crea tu primer objetivo para comenzar</p>
          </div>
        ) : (
          <div className="tasks-sections">
            {Object.entries(CATEGORIES).map(([catName, catData]) => {
              const catTasks = tasks.filter(t => t.category === catName)
              if (catTasks.length === 0) return null
              return (
                <div key={catName} className="category-section" style={{ '--cat-color': catData.color }}>
                  <div className="cat-header">
                    <h2>{catData.icon} {catName}</h2>
                    <span className="cat-count">{catTasks.filter(t => t.completedAt).length}/{catTasks.length}</span>
                  </div>

                  <ul className="cat-tasks">
                    {catTasks.map(t => {
                      const progress = t.duration > 0 ? ((t.duration - (t.remaining || 0)) / t.duration) : 0
                      return (
                        <li key={t.id} className={`gym-task ${t.running ? 'running' : ''} ${t.completedAt ? 'done' : ''} ${t.isMandatory ? 'mandatory' : ''}`}>
                          <div className="task-ring">
                            <Ring progress={progress} size={72} stroke={7} running={t.running} color={catData.color}>
                              <div className="time-inside">{formatTime(t.remaining)}</div>
                            </Ring>
                          </div>

                          <div className="task-info">
                            <div className="task-name">{t.title}</div>
                            {t.book && <div className="task-book">📖 {t.book}</div>}
                            <div className="task-meta">
                              {t.duration/60}m • {t.completedAt ? '✅ Completado' : 'pendiente'}
                            </div>
                          </div>

                          <div className="task-controls">
                            <button className="ctrl-play" onClick={() => toggleRunning(t.id)} title={t.running ? 'Pausar' : 'Iniciar'}>
                              {t.running ? '⏸' : '▶'}
                            </button>
                            <button className="ctrl-check" onClick={() => markCompleted(t.id)} title="Marcar como completado" style={{opacity: t.completedAt ? 1 : 0.5}}>
                              ☑
                            </button>
                            <button className="ctrl-reset" onClick={() => resetTask(t.id)} title="Reset">↻</button>
                            {!t.isMandatory && <button className="ctrl-del" onClick={() => removeTask(t.id)} title="Eliminar">✕</button>}
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <button className="btn-morning-routine" onClick={createMorningRoutine}>
        🌅 Crear Rutina Matutina (5:45 AM)
      </button>
    </div>
  )
}

function CircleProgress({ value, max, size = 60, color = '#06b6d4' }) {
  const radius = (size - 8) / 2
  const c = 2 * Math.PI * radius
  const progress = Math.min(1, value / max)
  const dash = progress * c
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="8" fill="none" />
      <circle cx={size/2} cy={size/2} r={radius} stroke={color} strokeWidth="8" fill="none"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c - dash}`}
        transform={`rotate(-90 ${size/2} ${size/2})`} />
      <text x={size/2} y={size/2 + 1} textAnchor="middle" dy="0.3em" fontSize="16" fontWeight="700" fill="#fff">{value}</text>
    </svg>
  )
}
