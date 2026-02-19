import { useState, useEffect } from 'react';
import '../styles/Contacto.css';

export default function Contacto() {
  const [adminInfo, setAdminInfo] = useState({
    whatsapp: '',
    telegram: '',
    email: '',
    instagram: '',
    mensaje: 'Hola, tengo una pregunta sobre la app...'
  });
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    // Cargar info de contacto del admin desde localStorage
    const adminContact = JSON.parse(localStorage.getItem('admin-contact') || '{}');
    if (Object.keys(adminContact).length > 0) {
      setAdminInfo(prev => ({ ...prev, ...adminContact }));
    } else {
      // Valores por defecto
      setAdminInfo(prev => ({
        ...prev,
        whatsapp: '+58',
        telegram: '@admin',
        email: 'laymef02@gmail.com',
        instagram: '@mchl_app'
      }));
    }
  }, []);

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleWhatsApp = () => {
    if (!adminInfo.whatsapp) return;
    const message = encodeURIComponent(adminInfo.mensaje);
    const phone = adminInfo.whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const handleTelegram = () => {
    if (!adminInfo.telegram) return;
    window.open(`https://t.me/${adminInfo.telegram.replace('@', '')}`, '_blank');
  };

  const handleInstagram = () => {
    if (!adminInfo.instagram) return;
    const username = adminInfo.instagram.replace('@', '');
    window.open(`https://instagram.com/${username}`, '_blank');
  };

  const handleEmail = () => {
    if (!adminInfo.email) return;
    const subject = encodeURIComponent('Consulta sobre MCHL App');
    const body = encodeURIComponent(adminInfo.mensaje);
    window.location.href = `mailto:${adminInfo.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="contacto-page">
      {/* Fondo animado */}
      <div className="contacto-bg"></div>

      <div className="contacto-content">
        {/* Header */}
        <header className="contacto-header">
          <h1>📞 Contacto & Soporte</h1>
          <p>¿Tienes una pregunta? ¡Ponte en contacto con nuestro equipo!</p>
        </header>

        {/* Mensaje */}
        <div className="mensaje-section">
          <label>Tu Mensaje:</label>
          <textarea
            value={adminInfo.mensaje}
            onChange={(e) => setAdminInfo({...adminInfo, mensaje: e.target.value})}
            className="text-area"
            placeholder="¿En qué podemos ayudarte?"
            rows={4}
          />
        </div>

        {/* Canales de Contacto */}
        <div className="contact-grid">
          {/* WhatsApp */}
          {adminInfo.whatsapp && (
            <div className="contact-card whatsapp">
              <div className="contact-icon">💬</div>
              <h3>WhatsApp</h3>
              <p className="contact-info">{adminInfo.whatsapp}</p>
              <div className="contact-actions">
                <button 
                  className="btn-contact btn-whatsapp"
                  onClick={handleWhatsApp}
                >
                  Enviar Mensaje
                </button>
                <button 
                  className={`btn-copy ${copied === 'whatsapp' ? 'copied' : ''}`}
                  onClick={() => copyToClipboard(adminInfo.whatsapp, 'whatsapp')}
                  title="Copiar número"
                >
                  {copied === 'whatsapp' ? '✓' : '📋'}
                </button>
              </div>
            </div>
          )}

          {/* Telegram */}
          {adminInfo.telegram && (
            <div className="contact-card telegram">
              <div className="contact-icon">✈️</div>
              <h3>Telegram</h3>
              <p className="contact-info">{adminInfo.telegram}</p>
              <div className="contact-actions">
                <button 
                  className="btn-contact btn-telegram"
                  onClick={handleTelegram}
                >
                  Abrir Chat
                </button>
                <button 
                  className={`btn-copy ${copied === 'telegram' ? 'copied' : ''}`}
                  onClick={() => copyToClipboard(adminInfo.telegram, 'telegram')}
                  title="Copiar usuario"
                >
                  {copied === 'telegram' ? '✓' : '📋'}
                </button>
              </div>
            </div>
          )}

          {/* Email */}
          {adminInfo.email && (
            <div className="contact-card email">
              <div className="contact-icon">✉️</div>
              <h3>Email</h3>
              <p className="contact-info">{adminInfo.email}</p>
              <div className="contact-actions">
                <button 
                  className="btn-contact btn-email"
                  onClick={handleEmail}
                >
                  Enviar Email
                </button>
                <button 
                  className={`btn-copy ${copied === 'email' ? 'copied' : ''}`}
                  onClick={() => copyToClipboard(adminInfo.email, 'email')}
                  title="Copiar email"
                >
                  {copied === 'email' ? '✓' : '📋'}
                </button>
              </div>
            </div>
          )}

          {/* Instagram */}
          {adminInfo.instagram && (
            <div className="contact-card instagram">
              <div className="contact-icon">📸</div>
              <h3>Instagram</h3>
              <p className="contact-info">{adminInfo.instagram}</p>
              <div className="contact-actions">
                <button 
                  className="btn-contact btn-instagram"
                  onClick={handleInstagram}
                >
                  Seguir
                </button>
                <button 
                  className={`btn-copy ${copied === 'instagram' ? 'copied' : ''}`}
                  onClick={() => copyToClipboard(adminInfo.instagram, 'instagram')}
                  title="Copiar usuario"
                >
                  {copied === 'instagram' ? '✓' : '📋'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Información util */}
        <div className="info-section">
          <div className="info-card">
            <h3>⏰ Horario de Respuesta</h3>
            <p>Respondemos consultas en un promedio de 2-4 horas durante días hábiles</p>
          </div>
          <div className="info-card">
            <h3>🚀 Tips de la App</h3>
            <ul>
              <li>✓ Usa la rutina matutina de 5:45 AM para productividad</li>
              <li>✓ Realiza backups regularmente desde el Panel Admin</li>
              <li>✓ Cambia tu capital inicial según tus necesidades</li>
              <li>✓ Revisa las estadísticas para mejorar tu desempeño</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
