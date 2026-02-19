import { useState, useEffect } from 'react';
import '../styles/Auth.css';

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login', 'request', 'success'
  const [usuarios, setUsuarios] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('usuarios');
    if (saved) {
      setUsuarios(JSON.parse(saved));
    } else {
      // Inicializar usuario admin en la primera carga
      const adminUser = {
        id: 'admin-001',
        email: 'laymef02@gmail.com',
        password: '10381159',
        createdAt: new Date().toISOString(),
        estado: 'activo',
        capitalInicial: 4000
      };
      localStorage.setItem('usuarios', JSON.stringify([adminUser]));
      setUsuarios([adminUser]);
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    const usuario = usuarios.find(u => u.email === email && u.password === password);
    if (usuario) {
      onLogin(usuario);
      localStorage.setItem('currentUser', JSON.stringify(usuario));
    } else {
      setError('Email o contraseña incorrectos');
    }
  };

  const handleRequestAccess = (e) => {
    e.preventDefault();
    setError('');

    if (!requestEmail.trim() || !requestMessage.trim()) {
      setError('Completa todos los campos');
      return;
    }

    // Verificar si ya tiene solicitud o es usuario
    if (usuarios.some(u => u.email === requestEmail)) {
      setError('Este email ya tiene acceso');
      return;
    }

    const solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    if (solicitudes.some(s => s.email === requestEmail)) {
      setError('Tu solicitud ya está siendo procesada');
      return;
    }

    const nueva = {
      id: Date.now(),
      email: requestEmail,
      mensaje: requestMessage,
      fecha: new Date().toLocaleDateString('es-ES'),
      estado: 'pendiente'
    };

    solicitudes.push(nueva);
    localStorage.setItem('solicitudes', JSON.stringify(solicitudes));

    setMode('success');
    setTimeout(() => {
      setRequestEmail('');
      setRequestMessage('');
      setMode('login');
    }, 3000);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-logo">
          <div className="logo-circle"></div>
          <h1>MCHL</h1>
          <p>Mi App Privada</p>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="auth-form">
            <h2>🔐 Acceso Privado</h2>
            <p className="form-subtitle">Ingresa tus credenciales para continuar</p>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="auth-input"
              />
            </div>

            <div className="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="auth-input"
              />
            </div>

            {error && <div className="error-message">❌ {error}</div>}

            <button type="submit" className="btn-login">
              Iniciar Sesión
            </button>

            <div className="divider">o</div>

            <button
              type="button"
              className="btn-request"
              onClick={() => setMode('request')}
            >
              📧 Solicitar Acceso
            </button>
          </form>
        )}

        {mode === 'request' && (
          <form onSubmit={handleRequestAccess} className="auth-form">
            <h2>📝 Solicitar Acceso</h2>
            <p className="form-subtitle">Completa el formulario para solicitar acceso</p>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="tu@email.com"
                value={requestEmail}
                onChange={(e) => setRequestEmail(e.target.value)}
                className="auth-input"
              />
            </div>

            <div className="form-group">
              <label>Mensaje (¿Por qué quieres acceso?)</label>
              <textarea
                placeholder="Cuéntame sobre ti..."
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                className="auth-textarea"
                rows="4"
              />
            </div>

            {error && <div className="error-message">❌ {error}</div>}

            <button type="submit" className="btn-send">
              ✓ Enviar Solicitud
            </button>

            <button
              type="button"
              className="btn-back"
              onClick={() => setMode('login')}
            >
              ← Volver al Login
            </button>
          </form>
        )}

        {mode === 'success' && (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h2>¡Solicitud Enviada!</h2>
            <p>Tu solicitud ha sido recibida. Serás notificado cuando sea aprobada.</p>
            <p className="email-sent">Revisa tu email: <strong>{requestEmail}</strong></p>
          </div>
        )}
      </div>
    </div>
  );
}
