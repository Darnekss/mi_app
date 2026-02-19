import { useState } from 'react';
import '../styles/ChangePassword.css';

export default function ChangePassword({ currentUser, onClose, onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChangePassword = (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validaciones
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Completa todos los campos');
      return;
    }

    if (currentPassword !== currentUser.password) {
      setError('Contraseña actual incorrecta');
      return;
    }

    if (newPassword.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (currentPassword === newPassword) {
      setError('La nueva contraseña debe ser diferente a la actual');
      return;
    }

    // Actualizar contraseña en localStorage
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const updated = usuarios.map(u =>
      u.id === currentUser.id ? { ...u, password: newPassword } : u
    );
    localStorage.setItem('usuarios', JSON.stringify(updated));

    // Actualizar el usuario actual
    const updatedUser = { ...currentUser, password: newPassword };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    setSuccess(true);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    if (onPasswordChanged) {
      setTimeout(() => {
        onPasswordChanged(updatedUser);
        onClose();
      }, 1500);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🔐 Cambiar Contraseña</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleChangePassword} className="password-form">
          {success ? (
            <div className="success-message">
              <div className="success-icon">✓</div>
              <p>¡Contraseña actualizada correctamente!</p>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>Contraseña Actual</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Ingresa tu contraseña actual"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="auth-input"
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Nueva Contraseña</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Mínimo 6 caracteres"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="auth-input"
                />
              </div>

              <div className="form-group">
                <label>Confirmar Contraseña</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirma tu nueva contraseña"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="auth-input"
                />
              </div>

              {error && <div className="error-message">❌ {error}</div>}

              <div className="password-requirements">
                <p className="requirement-title">Requisitos:</p>
                <ul>
                  <li className={newPassword.length >= 6 ? 'met' : ''}>Mínimo 6 caracteres</li>
                  <li className={newPassword !== currentPassword ? 'met' : ''}>Diferente a la actual</li>
                  <li className={newPassword === confirmPassword && newPassword ? 'met' : ''}>Contraseñas coinciden</li>
                </ul>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-update">
                  ✓ Actualizar Contraseña
                </button>
                <button type="button" className="btn-cancel" onClick={onClose}>
                  Cancelar
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
