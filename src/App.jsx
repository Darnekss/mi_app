import React, { useState, useEffect, Suspense, lazy } from "react"
import "./App.css"
import Sidebar from "./components/Sidebar"
import ErrorBoundary from "./components/ErrorBoundary"
import AuthGuard from "./components/AuthGuard"
import HelpAssistant from "./components/HelpAssistant"
import Auth from "./pages/Auth"
import Dashboard from "./pages/Dashboard"
import AdminPanel from "./pages/AdminPanel"
import Tareas from "./pages/Tareas"
import Notas from "./pages/Notas"
import Calendario from "./pages/Calendario"
import Carreras from "./pages/Carreras"
import VGas from "./pages/VGas"
import MiCuidado from "./pages/MiCuidado"
import Contacto from "./pages/Contacto"
const Trading = lazy(() => import("./pages/Trading").catch(err => {
  console.error('Trading dynamic import failed', err)
  return { default: () => <div style={{padding:20,color:'#fff'}}>Error al cargar módulo Trading</div> }
}))

function App() {
  const [section, setSection] = useState("dashboard")
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('currentUser')
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved))
      } catch (e) {
        console.error('Error loading user', e)
      }
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    try {
      console.log('App mounted, section=', section)
    } catch (e) {}
  }, [])

  const handleLogin = (usuario) => {
    setCurrentUser(usuario)
  }

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem('currentUser')
    setSection('dashboard')
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#0f172a',
        color: '#06b6d4',
        fontSize: '18px',
        fontWeight: 600
      }}>
        ⏳ Inicializando...
      </div>
    )
  }

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />
  }

  const renderSection = () => {
    switch (section) {
      case "tareas":
        return <Tareas />
      case "notas":
        return <Notas />
      case "calendario":
        return <Calendario />
      case "carreras":
        return <Carreras />
      case "vgas":
        return <VGas />
      case "trading":
        return (
          <Suspense fallback={<div style={{padding:20}}>Cargando Trading...</div>}>
            <Trading />
          </Suspense>
        )
      case "micuidado":
        return <MiCuidado />
      case "admin":
        return <AdminPanel />
      case "contacto":
        return <Contacto />
      default:
        return <Dashboard setSection={setSection} currentUser={currentUser} onUserUpdate={setCurrentUser} />
    }
  }

  return (
    <div className="layout">
      <Sidebar setSection={setSection} currentSection={section} currentUser={currentUser} onLogout={handleLogout} />
      <div className="content">
        <ErrorBoundary>
          <AuthGuard currentUser={currentUser}>
            {renderSection()}
          </AuthGuard>
        </ErrorBoundary>
      </div>
      <HelpAssistant currentSection={section} />
    </div>
  )
}

export default App
