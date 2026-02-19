import { useState, useEffect } from 'react';
import '../styles/AdminPanel.css';

export default function AdminPanel() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const [tab, setTab] = useState('solicitudes'); // 'solicitudes', 'usuarios', 'estadisticas', 'herramientas', 'configuracion'
  const [estadisticas, setEstadisticas] = useState({});
  const [selectedUserForReset, setSelectedUserForReset] = useState(null);
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [configData, setConfigData] = useState({
    whatsapp: '',
    telegram: '',
    email: '',
    instagram: ''
  });
  const [configSaved, setConfigSaved] = useState(false);

  useEffect(() => {
    const solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    setSolicitudes(solicitudes);
    setUsuarios(usuarios);
    
    // Cargar configuración de contacto
    const adminContact = JSON.parse(localStorage.getItem('admin-contact') || '{}');
    setConfigData(prev => ({ ...prev, ...adminContact }));
    
    calcularEstadisticas();
  }, [tab]);

  const calcularEstadisticas = () => {
    const tareas = JSON.parse(localStorage.getItem('mi-cuidado-tasks') || '[]');
    const carreras = JSON.parse(localStorage.getItem('carreras') || '[]');
    const ingresos = JSON.parse(localStorage.getItem('ingresos-externos') || '[]');
    const notas = JSON.parse(localStorage.getItem('notas') || '[]');
    const trades = JSON.parse(localStorage.getItem('trades') || '[]');

    setEstadisticas({
      totalTareas: tareas.length,
      tareasCompletadas: tareas.filter(t => t.completedAt).length,
      totalCarreras: carreras.length,
      capitalTaxi: carreras.reduce((sum, c) => sum + (c.ganancia || 0), 0),
      totalIngresos: ingresos.reduce((sum, i) => sum + (i.monto || 0), 0),
      totalNotas: notas.length,
      totalTrades: trades.length,
    });
  };

  const aceptarSolicitud = (solicitudId) => {
    const solicitud = solicitudes.find(s => s.id === solicitudId);
    if (!solicitud) return;

    // Marcar como aceptada
    const updated = solicitudes.map(s =>
      s.id === solicitudId ? { ...s, estado: 'aceptada' } : s
    );
    setSolicitudes(updated);
    localStorage.setItem('solicitudes', JSON.stringify(updated));

    setSelectedSolicitud({ ...solicitud, estado: 'aceptada' });
    alert(`✓ Acceso aceptado para ${solicitud.email}. Este usuario ahora puede crear sus credenciales.`);
  };

  const rechazarSolicitud = (solicitudId) => {
    const updated = solicitudes.map(s =>
      s.id === solicitudId ? { ...s, estado: 'rechazada' } : s
    );
    setSolicitudes(updated);
    localStorage.setItem('solicitudes', JSON.stringify(updated));
    setSelectedSolicitud(null);
    alert('❌ Solicitud rechazada');
  };

  const crearUsuario = (email) => {
    if (!newUserPassword.trim()) {
      alert('Ingresa una contraseña');
      return;
    }

    const nuevoUsuario = {
      id: Date.now(),
      email: email,
      password: newUserPassword,
      createdAt: new Date().toLocaleDateString('es-ES'),
      estado: 'activo',
      capitalInicial: 4000
    };

    const updated = [...usuarios, nuevoUsuario];
    setUsuarios(updated);
    localStorage.setItem('usuarios', JSON.stringify(updated));

    // Actualizar solicitud a "usuario_creado"
    const solicitudesUpdated = solicitudes.map(s =>
      s.email === email ? { ...s, estado: 'usuario_creado' } : s
    );
    setSolicitudes(solicitudesUpdated);
    localStorage.setItem('solicitudes', JSON.stringify(solicitudesUpdated));

    setNewUserPassword('');
    setSelectedSolicitud(null);
    alert(`✓ Usuario creado para ${email}`);
  };

  const eliminarUsuario = (usuarioId) => {
    const updated = usuarios.filter(u => u.id !== usuarioId);
    setUsuarios(updated);
    localStorage.setItem('usuarios', JSON.stringify(updated));
    alert('Usuario eliminado');
  };

  // Funciones avanzadas
  const exportarDatos = () => {
    const backup = {
      usuarios: JSON.parse(localStorage.getItem('usuarios') || '[]'),
      solicitudes: JSON.parse(localStorage.getItem('solicitudes') || '[]'),
      tareas: JSON.parse(localStorage.getItem('mi-cuidado-tasks') || '[]'),
      carreras: JSON.parse(localStorage.getItem('carreras') || '[]'),
      ingresos: JSON.parse(localStorage.getItem('ingresos-externos') || '[]'),
      notas: JSON.parse(localStorage.getItem('notas') || '[]'),
      trades: JSON.parse(localStorage.getItem('trades') || '[]'),
      vgas: JSON.parse(localStorage.getItem('vgas-records') || '[]'),
      exportedAt: new Date().toISOString(),
      version: appVersion
    };

    const dataStr = JSON.stringify(backup, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-MCHL-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    alert('✓ Datos exportados exitosamente');
  };

  const importarDatos = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backup = JSON.parse(e.target.result);
        localStorage.setItem('usuarios', JSON.stringify(backup.usuarios || []));
        localStorage.setItem('solicitudes', JSON.stringify(backup.solicitudes || []));
        localStorage.setItem('mi-cuidado-tasks', JSON.stringify(backup.tareas || []));
        localStorage.setItem('carreras', JSON.stringify(backup.carreras || []));
        localStorage.setItem('ingresos-externos', JSON.stringify(backup.ingresos || []));
        localStorage.setItem('notas', JSON.stringify(backup.notas || []));
        localStorage.setItem('trades', JSON.stringify(backup.trades || []));
        localStorage.setItem('vgas-records', JSON.stringify(backup.vgas || []));
        
        alert('✓ Datos restaurados exitosamente');
        window.location.reload();
      } catch (err) {
        alert('❌ Error al importar datos: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  const resetearDatosUsuario = (email) => {
    if (!window.confirm(`¿Resetear todos los datos de ${email}?`)) return;

    // Limpiar datos del usuario (mantener el usuario)
    localStorage.setItem('mi-cuidado-tasks', JSON.stringify([]));
    localStorage.setItem('carreras', JSON.stringify([]));
    localStorage.setItem('ingresos-externos', JSON.stringify([]));
    localStorage.setItem('notas', JSON.stringify([]));
    localStorage.setItem('trades', JSON.stringify([]));
    localStorage.setItem('vgas-records', JSON.stringify([]));
    
    alert(`✓ Datos de ${email} han sido eliminados`);
    setSelectedUserForReset(null);
    calcularEstadisticas();
  };

  const resetearTodoSistema = () => {
    if (!window.confirm('⚠️ ESTO ELIMINARÁ TODOS LOS DATOS. ¿Estás seguro?')) return;
    
    localStorage.clear();
    alert('✓ Sistema reseteado completamente');
    window.location.reload();
  };

  const guardarConfiguracion = () => {
    localStorage.setItem('admin-contact', JSON.stringify(configData));
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3000);
    alert('✓ Configuración guardada exitosamente');
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>🛡️ Panel de Administración</h1>
        <p>Gestiona acceso y usuarios</p>
      </div>

      <div className="admin-tabs">
        <button
          className={`tab ${tab === 'solicitudes' ? 'active' : ''}`}
          onClick={() => setTab('solicitudes')}
        >
          📧 Solicitudes ({solicitudes.filter(s => s.estado === 'pendiente').length})
        </button>
        <button
          className={`tab ${tab === 'usuarios' ? 'active' : ''}`}
          onClick={() => setTab('usuarios')}
        >
          👥 Usuarios ({usuarios.length})
        </button>
        <button
          className={`tab ${tab === 'estadisticas' ? 'active' : ''}`}
          onClick={() => setTab('estadisticas')}
        >
          📊 Estadísticas
        </button>
        <button
          className={`tab ${tab === 'herramientas' ? 'active' : ''}`}
          onClick={() => setTab('herramientas')}
        >
          🔧 Herramientas
        </button>
        <button
          className={`tab ${tab === 'configuracion' ? 'active' : ''}`}
          onClick={() => setTab('configuracion')}
        >
          ⚙️ Configuración
        </button>
      </div>

      <div className="admin-content">
        {tab === 'solicitudes' && (
          <div className="solicitudes-list">
            {solicitudes.length === 0 ? (
              <div className="empty">Sin solicitudes</div>
            ) : (
              solicitudes.map(s => (
                <div key={s.id} className={`solicitud-card ${s.estado}`}>
                  <div className="solicitud-header">
                    <div className="solicitud-email">{s.email}</div>
                    <span className={`estado-badge ${s.estado}`}>{s.estado}</span>
                  </div>
                  <div className="solicitud-mensaje">{s.mensaje}</div>
                  <div className="solicitud-fecha">{s.fecha}</div>

                  {s.estado === 'pendiente' && (
                    <div className="solicitud-actions">
                      <button
                        className="btn-accept"
                        onClick={() => aceptarSolicitud(s.id)}
                      >
                        ✓ Aceptar
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => rechazarSolicitud(s.id)}
                      >
                        ✕ Rechazar
                      </button>
                    </div>
                  )}

                  {s.estado === 'aceptada' && !usuarios.some(u => u.email === s.email) && (
                    <div className="create-user-section">
                      <p>Crear usuario para esta solicitud:</p>
                      <div className="password-input-group">
                        <input
                          type="password"
                          placeholder="Contraseña"
                          value={selectedSolicitud?.email === s.email ? newUserPassword : ''}
                          onChange={(e) => {
                            setSelectedSolicitud(s);
                            setNewUserPassword(e.target.value);
                          }}
                          className="auth-input"
                        />
                        <button
                          className="btn-create-user"
                          onClick={() => crearUsuario(s.email)}
                        >
                          Crear Usuario
                        </button>
                      </div>
                    </div>
                  )}

                  {s.estado === 'usuario_creado' && (
                    <div className="user-created-badge">
                      ✓ Usuario creado exitosamente
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'usuarios' && (
          <div className="usuarios-list">
            {usuarios.length === 0 ? (
              <div className="empty">Sin usuarios</div>
            ) : (
              usuarios.map(u => (
                <div key={u.id} className="usuario-card">
                  <div className="usuario-info">
                    <div className="usuario-email">{u.email}</div>
                    <div className="usuario-meta">
                      <span className="created">Creado: {u.createdAt}</span>
                      <span className={`estado ${u.estado}`}>{u.estado}</span>
                    </div>
                  </div>
                  <button
                    className="btn-remove"
                    onClick={() => eliminarUsuario(u.id)}
                  >
                    ✕ Eliminar
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'estadisticas' && (
          <div className="estadisticas-container">
            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-label">Total de Usuarios</span>
                <span className="stat-value">{usuarios.length}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Solicitudes Pendientes</span>
                <span className="stat-value">{solicitudes.filter(s => s.estado === 'pendiente').length}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Total Tareas</span>
                <span className="stat-value">{estadisticas.totalTareas}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Tareas Completadas</span>
                <span className="stat-value">{estadisticas.tareasCompletadas}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Total Carreras de Taxi</span>
                <span className="stat-value">{estadisticas.totalCarreras}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Capital Taxi Acumulado</span>
                <span className="stat-value">Bs {estadisticas.capitalTaxi?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Ingresos Externos Total</span>
                <span className="stat-value">Bs {estadisticas.totalIngresos?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Total de Notas</span>
                <span className="stat-value">{estadisticas.totalNotas}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Total de Trades</span>
                <span className="stat-value">{estadisticas.totalTrades}</span>
              </div>
            </div>
          </div>
        )}

        {tab === 'herramientas' && (
          <div className="herramientas-container">
            <div className="herramientas-grid">
              <div className="herramientas-section">
                <h3>💾 Backup & Restauración</h3>
                <button className="btn-primary" onClick={exportarDatos}>
                  📥 Descargar Backup Completo
                </button>
                <label className="btn-primary" style={{cursor: 'pointer', marginTop: '10px'}}>
                  📤 Restaurar desde Archivo
                  <input
                    type="file"
                    accept=".json"
                    onChange={importarDatos}
                    style={{display: 'none'}}
                  />
                </label>
                <p className="section-description">Descarga o restaura todos los datos de la app</p>
              </div>

              <div className="herramientas-section">
                <h3>🗑️ Limpiar Datos</h3>
                <select 
                  value={selectedUserForReset || ''} 
                  onChange={(e) => setSelectedUserForReset(e.target.value)}
                  className="select-input"
                >
                  <option value="">Selecciona un usuario...</option>
                  {usuarios.map(u => (
                    <option key={u.id} value={u.email}>{u.email}</option>
                  ))}
                </select>
                {selectedUserForReset && (
                  <button 
                    className="btn-danger"
                    onClick={() => resetearDatosUsuario(selectedUserForReset)}
                  >
                    ⚠️ Resetear Datos de {selectedUserForReset}
                  </button>
                )}
                <p className="section-description">Elimina todas las tareas, carreras, notas y trades de un usuario</p>
              </div>

              <div className="herramientas-section danger">
                <h3>⚠️ Zona de Peligro</h3>
                <button className="btn-danger-full" onClick={resetearTodoSistema}>
                  🗑️ RESETEAR TODO EL SISTEMA
                </button>
                <p className="section-description" style={{color: '#fca5a5'}}>Esto eliminará TODOS los datos. No se puede deshacer.</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'configuracion' && (
          <div className="configuracion-container">
            <div className="config-section">
              <h3>📞 Datos de Contacto</h3>
              <p className="config-description">Estos datos aparecerán en la página de Contacto para que los usuarios puedan comunicarse contigo</p>
              
              <div className="config-form">
                <div className="form-group">
                  <label>WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="Ej: +58 412-1234567"
                    value={configData.whatsapp}
                    onChange={(e) => setConfigData({...configData, whatsapp: e.target.value})}
                    className="config-input"
                  />
                </div>

                <div className="form-group">
                  <label>Telegram</label>
                  <input
                    type="text"
                    placeholder="Ej: @tu_usuario"
                    value={configData.telegram}
                    onChange={(e) => setConfigData({...configData, telegram: e.target.value})}
                    className="config-input"
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="Ej: tu@email.com"
                    value={configData.email}
                    onChange={(e) => setConfigData({...configData, email: e.target.value})}
                    className="config-input"
                  />
                </div>

                <div className="form-group">
                  <label>Instagram</label>
                  <input
                    type="text"
                    placeholder="Ej: @tu_usuario"
                    value={configData.instagram}
                    onChange={(e) => setConfigData({...configData, instagram: e.target.value})}
                    className="config-input"
                  />
                </div>

                <button 
                  className={`btn-save ${configSaved ? 'saved' : ''}`}
                  onClick={guardarConfiguracion}
                >
                  {configSaved ? '✓ Guardado' : '💾 Guardar Configuración'}
                </button>
              </div>
            </div>

            <div className="config-section info-section">
              <h3>ℹ️ Información de la App</h3>
              <div className="info-item">
                <span className="label">Versión:</span>
                <span className="value">{appVersion}</span>
              </div>
              <div className="info-item">
                <span className="label">Total de Usuarios:</span>
                <span className="value">{usuarios.length}</span>
              </div>
              <div className="info-item">
                <span className="label">Solicitudes Pendientes:</span>
                <span className="value">{solicitudes.filter(s => s.estado === 'pendiente').length}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
