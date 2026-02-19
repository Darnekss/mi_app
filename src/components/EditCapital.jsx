import { useState, useEffect } from 'react'
import '../styles/EditCapital.css'

export default function EditCapital({ currentUser, onClose, onCapitalChanged }) {
  const [currentCapital, setCurrentCapital] = useState(currentUser?.capitalInicial || 4000)
  const [newCapital, setNewCapital] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    setCurrentCapital(currentUser?.capitalInicial || 4000)
  }, [currentUser])

  const handleUpdateCapital = (e) => {
    e.preventDefault()
    setError('')

    const amount = parseFloat(newCapital)
    if (isNaN(amount) || amount <= 0) {
      setError('Ingresa un monto válido mayor a 0')
      return
    }

    if (!Number.isFinite(amount)) {
      setError('El monto debe ser un número válido')
      return
    }

    // Update usuarios array
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]')
    const updated = usuarios.map(u =>
      u.id === currentUser.id ? { ...u, capitalInicial: amount } : u
    )
    localStorage.setItem('usuarios', JSON.stringify(updated))

    // Update currentUser in localStorage
    const updatedUser = { ...currentUser, capitalInicial: amount }
    localStorage.setItem('currentUser', JSON.stringify(updatedUser))

    setSuccess(true)
    setCurrentCapital(amount)
    setNewCapital('')

    // Call parent callback
    if (onCapitalChanged) {
      onCapitalChanged(updatedUser)
    }

    setTimeout(() => {
      setSuccess(false)
      onClose()
    }, 1500)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>💰 Editar Capital Inicial</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {success ? (
          <div className="success-message">
            <span className="success-icon">✓</span>
            <p>¡Capital actualizado exitosamente!</p>
          </div>
        ) : (
          <form onSubmit={handleUpdateCapital} className="password-form">
            <div className="form-group">
              <label>Capital Actual</label>
              <div className="current-capital">
                <span className="amount-display">Bs {currentCapital.toFixed(2)}</span>
              </div>
            </div>

            <div className="form-group">
              <label>Nuevo Capital</label>
              <input
                type="number"
                placeholder="Ej: 5000"
                value={newCapital}
                onChange={(e) => setNewCapital(e.target.value)}
                className="auth-input"
                step="0.01"
                min="0"
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="capital-info">
              <p className="info-text">
                💡 El capital inicial se usa para calcular tus ganancias en el Dashboard.
              </p>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-update">
                Actualizar Capital
              </button>
              <button type="button" onClick={onClose} className="btn-cancel">
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
