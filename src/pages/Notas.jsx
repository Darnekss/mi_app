import { useState, useEffect } from 'react';
import '../styles/Notas.css';

export default function Notas() {
  const [notas, setNotas] = useState(() => {
    const saved = localStorage.getItem('notas');
    return saved ? JSON.parse(saved) : [];
  });

  const [ingresos, setIngresos] = useState(() => {
    const saved = localStorage.getItem('ingresos-externos');
    return saved ? JSON.parse(saved) : [];
  });

  const [notaTexto, setNotaTexto] = useState('');
  const [montoIngreso, setMontoIngreso] = useState('');
  const [descripcionIngreso, setDescripcionIngreso] = useState('');
  const [filtro, setFiltro] = useState('todas'); // 'todas', 'notas', 'ingresos'

  // Guardar notas
  useEffect(() => {
    localStorage.setItem('notas', JSON.stringify(notas));
  }, [notas]);

  // Guardar ingresos
  useEffect(() => {
    localStorage.setItem('ingresos-externos', JSON.stringify(ingresos));
  }, [ingresos]);

  const agregarNota = () => {
    if (!notaTexto.trim()) {
      alert('Escribe una nota');
      return;
    }

    const nueva = {
      id: Date.now(),
      texto: notaTexto,
      fecha: new Date().toLocaleDateString('es-ES'),
      hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      tipo: 'nota'
    };

    setNotas([nueva, ...notas]);
    setNotaTexto('');
  };

  const agregarIngreso = () => {
    if (!montoIngreso || !descripcionIngreso.trim()) {
      alert('Completa monto y descripción');
      return;
    }

    const nuevoIngreso = {
      id: Date.now(),
      monto: parseFloat(montoIngreso),
      descripcion: descripcionIngreso,
      fecha: new Date().toLocaleDateString('es-ES'),
      hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      tipo: 'ingreso'
    };

    setIngresos([nuevoIngreso, ...ingresos]);
    setMontoIngreso('');
    setDescripcionIngreso('');
  };

  const eliminarNota = (id) => {
    setNotas(notas.filter(n => n.id !== id));
  };

  const eliminarIngreso = (id) => {
    setIngresos(ingresos.filter(i => i.id !== id));
  };

  // Combinar y filtrar
  const totalIngresos = ingresos.reduce((sum, i) => sum + i.monto, 0);
  const items = filtro === 'notas' ? notas : filtro === 'ingresos' ? ingresos : [...notas, ...ingresos].sort((a, b) => b.id - a.id);

  return (
    <div className="notas-container">
      <header className="header-notas">
        <h1>📝 Notas e Ingresos</h1>
        <p className="subtitulo">Gestiona tus notas y registra ingresos externos</p>
      </header>

      {/* Stats Cards */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <div className="stat-label">Total Notas</div>
            <div className="stat-value">{notas.length}</div>
          </div>
        </div>
        <div className="stat-card income">
          <div className="stat-icon">💵</div>
          <div className="stat-content">
            <div className="stat-label">Ingresos Externos</div>
            <div className="stat-value">Bs {totalIngresos.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* Forms Grid */}
      <div className="forms-grid">
        {/* Agregar Nota */}
        <div className="form-card">
          <h2>✏️ Nueva Nota</h2>
          <textarea
            placeholder="Escribe tu nota aquí..."
            value={notaTexto}
            onChange={(e) => setNotaTexto(e.target.value)}
            className="textarea-input"
            rows="5"
          />
          <button onClick={agregarNota} className="btn-add nota-btn">
            ✓ Agregar Nota
          </button>
        </div>

        {/* Agregar Ingreso Externo */}
        <div className="form-card">
          <h2>💰 Ingreso Externo</h2>
          <div className="form-grupo">
            <label>Monto (Bs)</label>
            <input
              type="number"
              placeholder="0.00"
              step="0.01"
              value={montoIngreso}
              onChange={(e) => setMontoIngreso(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="form-grupo">
            <label>Descripción</label>
            <input
              type="text"
              placeholder="¿De dónde viene este dinero?"
              value={descripcionIngreso}
              onChange={(e) => setDescripcionIngreso(e.target.value)}
              className="input-field"
            />
          </div>
          <button onClick={agregarIngreso} className="btn-add ingreso-btn">
            ✓ Registrar Ingreso
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          className={`tab ${filtro === 'todas' ? 'active' : ''}`}
          onClick={() => setFiltro('todas')}
        >
          Todas ({notas.length + ingresos.length})
        </button>
        <button
          className={`tab ${filtro === 'notas' ? 'active' : ''}`}
          onClick={() => setFiltro('notas')}
        >
          Notas ({notas.length})
        </button>
        <button
          className={`tab ${filtro === 'ingresos' ? 'active' : ''}`}
          onClick={() => setFiltro('ingresos')}
        >
          Ingresos ({ingresos.length})
        </button>
      </div>

      {/* Items List */}
      <div className="items-list">
        {items.length === 0 ? (
          <div className="empty-state">
            <p>😴 Sin {filtro === 'notas' ? 'notas' : filtro === 'ingresos' ? 'ingresos' : 'registros'} aún</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className={`item ${item.tipo}`}>
              <div className="item-header">
                <span className="item-icon">
                  {item.tipo === 'nota' ? '📝' : '💵'}
                </span>
                <div className="item-meta">
                  {item.tipo === 'nota' ? (
                    <div className="item-title">Nota - {item.fecha}</div>
                  ) : (
                    <div className="item-title">
                      {item.descripcion} • {item.fecha}
                    </div>
                  )}
                  <div className="item-time">{item.hora}</div>
                </div>
                {item.tipo === 'ingreso' && (
                  <div className="item-amount">
                    +Bs {item.monto.toFixed(2)}
                  </div>
                )}
              </div>
              <div className="item-content">
                {item.tipo === 'nota' ? item.texto : item.descripcion}
              </div>
              <button
                onClick={() => (item.tipo === 'nota' ? eliminarNota(item.id) : eliminarIngreso(item.id))}
                className="btn-delete"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
