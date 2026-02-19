import React, { useState, useEffect } from 'react'
import '../styles/Sidebar.css'
import ChangePassword from './ChangePassword'

function Sidebar({ setSection, currentSection, currentUser, onLogout }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const items = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'tareas', label: 'Tareas' },
    { key: 'notas', label: 'Notas' },
    { key: 'calendario', label: 'Calendario' },
    { key: 'carreras', label: 'Carreras' },
    { key: 'vgas', label: 'V-GAS' },
    { key: 'trading', label: 'Trading' },
    { key: 'micuidado', label: 'Mi Cuidado' },
    { key: 'contacto', label: 'Contacto' }
  ]

  const isOwner = currentUser?.email === 'laymef02@gmail.com'

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && mobileOpen) setMobileOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  return (
    <>
      <button className="mobile-hamburger" aria-label="Abrir menú" onClick={() => setMobileOpen(true)}>☰</button>
      {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand" onClick={() => setSection('dashboard')}>
        <div className="logo" aria-hidden>
          <svg width="42" height="42" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="g1" x1="0" x2="1">
                <stop offset="0" stopColor="#06b6d4" />
                <stop offset="1" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <rect x="6" y="6" width="88" height="88" rx="18" fill="none" stroke="url(#g1)" strokeWidth="6" opacity="0.12"/>
            <text x="50" y="60" textAnchor="middle" fontFamily="Inter,Segoe UI,Helvetica,Arial" fontWeight="700" fontSize="36" fill="url(#g1)">MCHL</text>
          </svg>
        </div>
        <div className="brand-text">
          <div className="brand-title">MCHL</div>
          <div className="brand-sub">Mi App</div>
        </div>
        <button className="collapse-btn" onClick={(e) => { e.stopPropagation(); setCollapsed(s => !s) }} aria-label="Toggle sidebar">☰</button>
      </div>

      {currentUser && (
        <div className="user-info">
          <div className="user-avatar">{currentUser.email.charAt(0).toUpperCase()}</div>
          <div className="user-details">
            <div className="user-email">{currentUser.email}</div>
            {isOwner && <div className="user-badge">Admin</div>}
          </div>
          <button className="btn-password" onClick={() => setShowPasswordModal(true)} title="Cambiar contraseña">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="7" y="12" width="10" height="8" rx="1" stroke="currentColor" strokeWidth="2"/>
              <path d="M7 12V10a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="12" cy="16" r="1.5" fill="currentColor"/>
            </svg>
          </button>
        </div>
      )}

      <nav className="nav">
        <ul>
          {items.map(i => (
            <li key={i.key} className={`nav-item ${currentSection === i.key ? 'active' : ''}`} onClick={() => setSection(i.key)} title={i.label}>
              <span className="nav-icon" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="#06b6d4" strokeOpacity="0.12" strokeWidth="2"/><path d="M8 12h8" stroke="#06b6d4" strokeWidth="1.6" strokeLinecap="round"/></svg>
              </span>
              <span className="nav-label">{i.label}</span>
              <span className="nav-glow" aria-hidden />
            </li>
          ))}
          {isOwner && (
            <li className={`nav-item ${currentSection === 'admin' ? 'active' : ''}`} onClick={() => setSection('admin')} title="Panel Admin">
              <span className="nav-icon" aria-hidden>🛡️</span>
              <span className="nav-label">Admin</span>
              <span className="nav-glow" aria-hidden />
            </li>
          )}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={onLogout} title="Cerrar sesión">
          <span className="logout-icon">🚪</span>
          <span className="logout-label">Salir</span>
        </button>
      </div>

      {showPasswordModal && currentUser && (
        <ChangePassword 
          currentUser={currentUser}
          onClose={() => setShowPasswordModal(false)}
          onPasswordChanged={(updatedUser) => {
            setShowPasswordModal(false)
          }}
        />
      )}
    </aside>
    </>
  )
}


export default Sidebar
